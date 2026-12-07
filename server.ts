import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FEEDBACK_DIR = path.join(__dirname, '.data');
const FEEDBACK_CSV_PATH = path.join(FEEDBACK_DIR, 'feedback-submissions.csv');
const STATIC_ASSET_EXT_RE =
  /\.(?:js|mjs|cjs|css|map|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|eot|json|wasm|txt|xml|pdf|mp4|webm|mp3|wav)$/i;
const COMPRESSIBLE_EXT_RE = /\.(?:html|js|mjs|cjs|css|svg|json|txt|xml|md)$/i;

function resolvePort(): number {
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--port' && argv[i + 1]) {
      const parsed = Number(argv[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    }
  }

  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);
  const fallbackPort = Number.isInteger(defaultAppPort) && defaultAppPort > 0 ? defaultAppPort : 3000;
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const isDev =
    process.env.NODE_ENV !== 'production' || process.env.npm_lifecycle_event === 'dev';

  // In preview containers, PORT may match NGINX_PORT (e.g. 8080) while nginx proxies to port 3000.
  if (isDev || (Number.isInteger(nginxPort) && nginxPort > 0 && envPort === nginxPort)) {
    return fallbackPort;
  }

  return Number.isInteger(envPort) && envPort > 0 ? envPort : fallbackPort;
}

const escapeCsvCell = (value: string): string => {
  const formulaSafe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
};

async function appendPrivateFeedbackRow(comment: string, submittedAt: string): Promise<void> {
  try {
    await fs.mkdir(FEEDBACK_DIR, { recursive: true });
    let needsHeader = false;
    try {
      await fs.access(FEEDBACK_CSV_PATH);
    } catch {
      needsHeader = true;
    }
    const line = `${escapeCsvCell(submittedAt)},${escapeCsvCell(comment)}\n`;
    if (needsHeader) {
      await fs.writeFile(FEEDBACK_CSV_PATH, `Submitted At,Comment\n${line}`, 'utf8');
    } else {
      await fs.appendFile(FEEDBACK_CSV_PATH, line, 'utf8');
    }
  } catch {
    // Ignore filesystem errors on read-only environments
  }
}

const isSharePointViewerUrl = (rawUrl: string): boolean => {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;
    if (host.endsWith('sharepoint.com') && /\/:(x|w|p|b|o):/i.test(pathname)) {
      return true;
    }
    if (host === '1drv.ms' || host.endsWith('onedrive.live.com')) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

function createGzipStaticMiddleware(distDir: string) {
  const cache = new Map<string, { gz: Buffer; mtimeMs: number; contentType: string }>();

  const getContentType = (ext: string): string => {
    switch (ext) {
      case '.js':
      case '.mjs':
      case '.cjs':
        return 'application/javascript; charset=utf-8';
      case '.css':
        return 'text/css; charset=utf-8';
      case '.svg':
        return 'image/svg+xml';
      case '.json':
        return 'application/json; charset=utf-8';
      case '.html':
        return 'text/html; charset=utf-8';
      case '.md':
      case '.txt':
        return 'text/plain; charset=utf-8';
      default:
        return 'application/octet-stream';
    }
  };

  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    if (!acceptEncoding.includes('gzip')) {
      next();
      return;
    }
    const reqPath = req.path || '/';
    if (!COMPRESSIBLE_EXT_RE.test(reqPath) || reqPath.endsWith('/index.html')) {
      next();
      return;
    }

    const safeRel = path.posix.normalize(reqPath).replace(/^\/+/, '');
    if (safeRel.startsWith('..')) {
      next();
      return;
    }
    const absPath = path.resolve(distDir, safeRel);
    if (!absPath.startsWith(distDir + path.sep)) {
      next();
      return;
    }

    try {
      const stat = await fs.stat(absPath);
      if (!stat.isFile() || stat.size < 1024) {
        next();
        return;
      }

      let entry = cache.get(absPath);
      if (!entry || entry.mtimeMs !== stat.mtimeMs) {
        const raw = await fs.readFile(absPath);
        const gz = zlib.gzipSync(raw, { level: 6 });
        const ext = path.extname(absPath).toLowerCase();
        entry = { gz, mtimeMs: stat.mtimeMs, contentType: getContentType(ext) };
        if (cache.size > 100) cache.clear();
        cache.set(absPath, entry);
      }

      res.setHeader('Content-Type', entry.contentType);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader(
        'Cache-Control',
        reqPath.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600'
      );
      res.setHeader('Content-Length', String(entry.gz.length));
      if (req.method === 'HEAD') {
        res.status(200).end();
      } else {
        res.status(200).send(entry.gz);
      }
    } catch {
      next();
    }
  };
}

function mountStaticProductionRoutes(app: express.Express, distDir: string, distIndexPath: string) {
  app.use(createGzipStaticMiddleware(distDir));

  app.use(
    express.static(distDir, {
      index: false,
      setHeaders(res, filePath) {
        const normalized = filePath.replace(/\\/g, '/');
        if (normalized.endsWith('/index.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        } else if (normalized.includes('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      },
    })
  );

  // Never fall through API or missing static asset paths to index.html (avoids JS MIME-type mismatch errors)
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.get('/{*splat}', (req: Request, res: Response) => {
    const reqPath = req.path || '/';
    if (reqPath.startsWith('/assets/') || STATIC_ASSET_EXT_RE.test(reqPath)) {
      res.status(404).type('text/plain').send('Asset not found');
      return;
    }

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Vary', 'Accept-Encoding');
    res.sendFile(distIndexPath, (err) => {
      if (err && !res.headersSent) {
        res.status(500).type('text/plain').send('Unable to load application');
      }
    });
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  const port = resolvePort();

  app.use(express.json({ limit: '128kb' }));

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  app.get('/healthz', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  app.get('/cronium-prototype.html', (req: Request, res: Response) => {
    const standalonePath = path.resolve(__dirname, 'cronium-prototype.html');
    if (req.query.download === '1') {
      res.setHeader('Content-Disposition', 'attachment; filename="cronium-prototype.html"');
    }
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(standalonePath, (err) => {
      if (err && !res.headersSent) {
        res.status(404).type('text/plain').send('Standalone prototype HTML not found');
      }
    });
  });

  app.post('/api/ai/edit-profile', async (req: Request, res: Response) => {
    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!rawPrompt) {
      res.status(400).json({ error: 'Please enter a prompt describing how you want to customize your profile.' });
      return;
    }
    if (rawPrompt.length > 800) {
      res.status(400).json({ error: 'Prompt is too long. Please keep it under 800 characters.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured. Please check your API key in Settings > Secrets.',
      });
      return;
    }

    const current = (req.body?.currentProfile ?? {}) as {
      displayName?: string;
      roleTitle?: string;
      bio?: string;
      primaryInstitution?: string;
      secondaryInstitution?: string;
      avatarFrame?: string;
      coverId?: string;
      availableFrames?: Array<{ id: string; name: string; subtitle: string }>;
      availableCovers?: Array<{ id: string; name: string; tag: string }>;
    };

    const allowedFrameIds = ['none', 'open_to_collab', 'founder', 'builder', 'mentor', 'cronium_core'];
    const availableCoversList = Array.isArray(current.availableCovers)
      ? current.availableCovers.map((c) => `${c.id} (${c.name} - ${c.tag})`).join(', ')
      : 'cover_skyscrapers, cover_alpine, cover_botanical, cover_sunset, cover_nordic';

    const systemInstruction = [
      'You are an executive personal branding and profile customization assistant inside the Cronium professional community platform.',
      'Given the user\'s current profile and their natural-language customization prompt, return an updated profile JSON object.',
      'Rules:',
      '- Preserve the user\'s existing displayName, institutions, and factual details unless the prompt asks to change or refine them.',
      '- Make roleTitle crisp and executive (under 85 characters).',
      '- Make bio compelling, authentic, and concise (1 to 3 sentences, under 260 characters).',
      '- Choose recommendedFrameId strictly from: none, open_to_collab, founder, builder, mentor, cronium_core. Never suggest Open to Work or Hiring.',
      '- Only set recommendedCoverId to one of the available cover IDs if the user asks for a theme, aesthetic, vibe, or background change; otherwise return an empty string "".',
      '- Provide a concise 1-sentence summary describing the edits made.',
    ].join('\n');

    const userMessage = [
      `Current Profile:`,
      `- Display Name: ${current.displayName || 'Jennies Vance'}`,
      `- Role & Focus: ${current.roleTitle || ''}`,
      `- Bio: ${current.bio || ''}`,
      `- Primary Institution: ${current.primaryInstitution || ''}`,
      `- Secondary Institution: ${current.secondaryInstitution || ''}`,
      `- Current Frame: ${current.avatarFrame || 'none'}`,
      `- Current Cover ID: ${current.coverId || ''}`,
      `- Available Cover IDs: ${availableCoversList}`,
      '',
      `User Customization Prompt: "${rawPrompt}"`,
    ].join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userMessage,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              displayName: { type: Type.STRING, description: 'Updated display name.' },
              roleTitle: { type: Type.STRING, description: 'Updated role and focus headline.' },
              bio: { type: Type.STRING, description: 'Updated concise executive bio.' },
              primaryInstitution: { type: Type.STRING, description: 'Primary company, lab, or organization.' },
              secondaryInstitution: { type: Type.STRING, description: 'Secondary institution or alma mater, or empty string.' },
              recommendedFrameId: {
                type: Type.STRING,
                description: 'One of: none, open_to_collab, founder, builder, mentor, cronium_core.',
              },
              recommendedCoverId: {
                type: Type.STRING,
                description: 'Matching curated cover ID if requested, otherwise empty string.',
              },
              summary: { type: Type.STRING, description: 'Concise 1-sentence summary of edits made.' },
            },
            required: [
              'displayName',
              'roleTitle',
              'bio',
              'primaryInstitution',
              'secondaryInstitution',
              'recommendedFrameId',
              'recommendedCoverId',
              'summary',
            ],
          },
        },
      });

      const rawText = (response.text ?? '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      if (!rawText) {
        res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const safeFrame =
        typeof parsed.recommendedFrameId === 'string' && allowedFrameIds.includes(parsed.recommendedFrameId)
          ? parsed.recommendedFrameId
          : current.avatarFrame && allowedFrameIds.includes(current.avatarFrame)
          ? current.avatarFrame
          : 'none';

      res.status(200).json({
        displayName:
          typeof parsed.displayName === 'string' && parsed.displayName.trim()
            ? parsed.displayName.trim()
            : current.displayName || 'Jennies Vance',
        roleTitle:
          typeof parsed.roleTitle === 'string' && parsed.roleTitle.trim()
            ? parsed.roleTitle.trim()
            : current.roleTitle || '',
        bio:
          typeof parsed.bio === 'string' && parsed.bio.trim()
            ? parsed.bio.trim()
            : current.bio || '',
        primaryInstitution:
          typeof parsed.primaryInstitution === 'string'
            ? parsed.primaryInstitution.trim()
            : current.primaryInstitution || '',
        secondaryInstitution:
          typeof parsed.secondaryInstitution === 'string'
            ? parsed.secondaryInstitution.trim()
            : current.secondaryInstitution || '',
        recommendedFrameId: safeFrame,
        recommendedCoverId:
          typeof parsed.recommendedCoverId === 'string' ? parsed.recommendedCoverId.trim() : '',
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim()
            : 'Customized your profile based on your prompt.',
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error calling Gemini API.';
      const status =
        message.includes('403') || message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 502;
      res.status(status).json({
        error:
          status === 403
            ? 'Gemini API permission denied. Please verify your API key in Settings > Secrets.'
            : status === 429
            ? 'AI rate limit reached. Please wait a moment and try again.'
            : `Could not customize profile with AI: ${message}`,
      });
    }
  });

  app.post('/api/ai/invite-note', async (req: Request, res: Response) => {
    const serverName =
      typeof req.body?.serverName === 'string' ? req.body.serverName.trim().slice(0, 80) : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 300) : '';
    const currentNote =
      typeof req.body?.currentNote === 'string' ? req.body.currentNote.trim().slice(0, 240) : '';
    const sanitizeList = (val: unknown, max: number): string[] =>
      Array.isArray(val)
        ? val
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .map((item) => item.trim().slice(0, 50))
            .slice(0, max)
        : [];
    const tags = sanitizeList(req.body?.tags, 6);
    const locations = sanitizeList(req.body?.locations, 5);

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({ error: 'Gemini API key is not configured.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          `Server Name: ${serverName || 'Our New Server'}`,
          `Topics: ${tags.length > 0 ? tags.join(', ') : 'Shared interests'}`,
          `Locations: ${locations.length > 0 ? locations.join(', ') : 'Global'}`,
          description ? `Description: ${description}` : '',
          currentNote ? `Previous draft (write a fresh variation): ${currentNote}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
        config: {
          systemInstruction:
            'Write a warm, friendly, concise 1-to-2 sentence invite note (under 160 characters) inviting matched peers to join a new Cronium server. Natural human tone, no hashtags, no quotes, no robotic phrasing.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              inviteNote: { type: Type.STRING },
            },
            required: ['inviteNote'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}') as { inviteNote?: string };
      const note = typeof parsed.inviteNote === 'string' ? parsed.inviteNote.trim() : '';
      if (!note) {
        res.status(502).json({ error: 'Failed to generate invite note.' });
        return;
      }
      res.json({ inviteNote: note.slice(0, 220) });
    } catch (err) {
      console.error('AI invite-note error:', err);
      res.status(500).json({ error: 'Could not generate invite note.' });
    }
  });

  app.post('/api/ai/create-group', async (req: Request, res: Response) => {
    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const customName = typeof req.body?.customName === 'string' ? req.body.customName.trim() : '';
    const sanitizeStringList = (val: unknown, maxItems: number): string[] =>
      Array.isArray(val)
        ? val
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .map((item) => item.trim().slice(0, 60))
            .slice(0, maxItems)
        : [];

    const interests = sanitizeStringList(req.body?.interests, 15);
    const hobbies = sanitizeStringList(req.body?.hobbies, 15);
    const goals = sanitizeStringList(req.body?.goals, 15);
    const locations = sanitizeStringList(req.body?.locations, 10);

    if (interests.length === 0 && hobbies.length === 0 && goals.length === 0) {
      res.status(400).json({
        error: 'Please select at least one Trending Topic before generating a server.',
      });
      return;
    }

    if (rawPrompt.length > 800) {
      res.status(400).json({ error: 'Prompt is too long. Please keep it under 800 characters.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'Gemini API key is not configured. Please check your API key in Settings > Secrets.',
      });
      return;
    }

    interface CandidateInput {
      id: string;
      name: string;
      role: string;
      company: string;
      location: string;
      bio: string;
      skills: string[];
    }

    const rawCandidates = Array.isArray(req.body?.candidateMembers) ? req.body.candidateMembers : [];
    const candidateMembers: CandidateInput[] = rawCandidates
      .filter((c: unknown): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
      .slice(0, 28)
      .map((c) => ({
        id: typeof c.id === 'string' ? c.id.trim().slice(0, 80) : '',
        name: typeof c.name === 'string' ? c.name.trim().slice(0, 80) : '',
        role: typeof c.role === 'string' ? c.role.trim().slice(0, 100) : '',
        company: typeof c.company === 'string' ? c.company.trim().slice(0, 100) : '',
        location: typeof c.location === 'string' ? c.location.trim().slice(0, 80) : '',
        bio: typeof c.bio === 'string' ? c.bio.trim().slice(0, 200) : '',
        skills: sanitizeStringList(c.skills, 8),
      }))
      .filter((c) => c.id && c.name);

    const allowedCandidateIds = new Set(candidateMembers.map((c) => c.id));

    const systemInstruction = [
      'You are Cronium’s AI Community Architect & Peer Matchmaker.',
      'Given a user’s natural-language prompt and/or selected interests, hobbies, goals, and preferred member locations, design a vibrant, focused community server and automatically select the best-matching peers to invite.',
      'Rules:',
      '- Create a crisp, natural, memorable serverName (2–5 words, no emojis, no buzzword clichés). If customName is provided, keep it or lightly polish it.',
      '- Write a concise tagline (under 90 characters) and a welcoming 1–2 sentence description (under 220 characters).',
      '- Pick one clean category string (e.g., "Machine Learning", "Robotics", "Space", "Startups", "Music", "Photography", "Travel", "Gaming", "Design", "Climate Tech", "Biotech", "Security", "Chess", "Culinary", "Physics", "Community").',
      '- Provide 3 to 5 concise topic tags relevant to the prompt and selected bars.',
      '- Provide exactly 4 lowercase hyphenated channels: always include "general" first and "local-conversation" second, plus 2 tailored channels (e.g., "projects", "resources", "weekend-meetups", "showcase"). Each channel needs a crisp 1-line topic.',
      '- Write a warm, authentic welcomeMessage (2–3 sentences) for #general that kicks off conversation among the invited members.',
      '- Write a short, friendly inviteNote (1–2 sentences) sent automatically to invited peers explaining what unites the group.',
      '- From the provided candidateMembers list, select 5 to 8 people who genuinely and directly match the user’s prompt, interests, hobbies, goals, and preferred member locations. NEVER invite people whose background or skills are unrelated to the server topic. Return their exact memberId, a specific 1-sentence matchReason citing concrete overlapping interests/hobbies/goals/location, and 2–3 short sharedSignals.',
      '- ONLY return memberId values that appear verbatim in candidateMembers. Never invent new member IDs.',
    ].join('\n');

    const candidateLines = candidateMembers
      .map(
        (c) =>
          `- [${c.id}] ${c.name} | ${c.role} @ ${c.company} (${c.location}) | Skills: ${c.skills.join(', ')} | Bio: ${c.bio}`
      )
      .join('\n');

    const userMessage = [
      customName ? `Preferred Server Name: ${customName}` : 'Preferred Server Name: (Generate an ideal name)',
      rawPrompt ? `User Prompt: "${rawPrompt}"` : 'User Prompt: (None — use selected bars below)',
      `Selected Interests: ${interests.length > 0 ? interests.join(', ') : 'None'}`,
      `Selected Hobbies: ${hobbies.length > 0 ? hobbies.join(', ') : 'None'}`,
      `Selected Goals: ${goals.length > 0 ? goals.join(', ') : 'None'}`,
      `Preferred Member Locations: ${locations.length > 0 ? locations.join(', ') : 'Any / Global'}`,
      '',
      'Candidate Members to Evaluate for Auto-Invite:',
      candidateLines || '(No candidate members supplied)',
    ].join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userMessage,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              serverName: { type: Type.STRING, description: 'Concise, memorable server name.' },
              tagline: { type: Type.STRING, description: 'Punchy 1-line focus tagline.' },
              description: { type: Type.STRING, description: 'Welcoming 1-2 sentence server overview.' },
              category: { type: Type.STRING, description: 'Primary community category.' },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 5 concise topic tags.',
              },
              channels: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: 'Lowercase hyphenated channel name.' },
                    topic: { type: Type.STRING, description: 'Brief 1-line channel purpose.' },
                  },
                  required: ['name', 'topic'],
                },
                description: 'Exactly 4 channels starting with general and local-conversation.',
              },
              welcomeMessage: {
                type: Type.STRING,
                description: 'Warm kickoff message for #general.',
              },
              inviteNote: {
                type: Type.STRING,
                description: 'Friendly 1-2 sentence auto-invite message sent to matched peers.',
              },
              matchedInvites: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    memberId: { type: Type.STRING, description: 'Exact ID from candidateMembers.' },
                    matchReason: {
                      type: Type.STRING,
                      description: '1-sentence reason explaining shared interests, hobbies, or goals.',
                    },
                    sharedSignals: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '2 to 3 short shared interest/hobby/goal tags.',
                    },
                  },
                  required: ['memberId', 'matchReason', 'sharedSignals'],
                },
                description: '6 to 8 matched peers selected from candidateMembers.',
              },
            },
            required: [
              'serverName',
              'tagline',
              'description',
              'category',
              'tags',
              'channels',
              'welcomeMessage',
              'inviteNote',
              'matchedInvites',
            ],
          },
        },
      });

      const rawText = (response.text ?? '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      if (!rawText) {
        res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      const safeServerName =
        typeof parsed.serverName === 'string' && parsed.serverName.trim()
          ? parsed.serverName.trim().slice(0, 70)
          : customName || 'Cronium Builders Circle';

      const safeTagline =
        typeof parsed.tagline === 'string' && parsed.tagline.trim()
          ? parsed.tagline.trim().slice(0, 120)
          : 'Curated group united by shared interests, hobbies, and goals.';

      const safeDescription =
        typeof parsed.description === 'string' && parsed.description.trim()
          ? parsed.description.trim().slice(0, 280)
          : safeTagline;

      const safeCategory =
        typeof parsed.category === 'string' && parsed.category.trim()
          ? parsed.category.trim().slice(0, 40)
          : interests[0] || hobbies[0] || goals[0] || 'Community';

      const safeTags = sanitizeStringList(parsed.tags, 5);
      const fallbackTags = [...interests, ...hobbies, ...goals].slice(0, 4);

      const rawChannels = Array.isArray(parsed.channels) ? parsed.channels : [];
      const parsedChannels = rawChannels
        .filter((ch: unknown): ch is Record<string, unknown> => Boolean(ch && typeof ch === 'object'))
        .map((ch) => ({
          name:
            typeof ch.name === 'string'
              ? ch.name
                  .trim()
                  .toLowerCase()
                  .replace(/^#/, '')
                  .replace(/[^a-z0-9-]+/g, '-')
                  .replace(/^-+|-+$/g, '')
                  .slice(0, 32)
              : '',
          topic: typeof ch.topic === 'string' ? ch.topic.trim().slice(0, 140) : '',
        }))
        .filter((ch) => ch.name);

      const channelByName = new Map<string, { name: string; topic: string }>();
      channelByName.set('general', {
        name: 'general',
        topic: `Welcome lounge and open discussion for ${safeServerName}`,
      });
      channelByName.set('local-conversation', {
        name: 'local-conversation',
        topic: `Local city meetups, regional hubs & IRL sessions for ${safeServerName}`,
      });
      for (const ch of parsedChannels) {
        channelByName.set(ch.name, {
          name: ch.name,
          topic: ch.topic || `Focused discussions in #${ch.name}`,
        });
      }
      const finalChannels = Array.from(channelByName.values()).slice(0, 4);

      const rawInvites = Array.isArray(parsed.matchedInvites) ? parsed.matchedInvites : [];
      const seenInviteIds = new Set<string>();
      const validInvites = rawInvites
        .filter((inv: unknown): inv is Record<string, unknown> => Boolean(inv && typeof inv === 'object'))
        .map((inv) => ({
          memberId: typeof inv.memberId === 'string' ? inv.memberId.trim() : '',
          matchReason:
            typeof inv.matchReason === 'string' && inv.matchReason.trim()
              ? inv.matchReason.trim().slice(0, 180)
              : 'Shares aligned interests, hobbies, and goals with this group.',
          sharedSignals: sanitizeStringList(inv.sharedSignals, 3),
        }))
        .filter((inv) => {
          if (!inv.memberId || !allowedCandidateIds.has(inv.memberId) || seenInviteIds.has(inv.memberId)) {
            return false;
          }
          seenInviteIds.add(inv.memberId);
          return true;
        })
        .slice(0, 8);

      res.status(200).json({
        serverName: safeServerName,
        tagline: safeTagline,
        description: safeDescription,
        category: safeCategory,
        tags: safeTags.length > 0 ? safeTags : fallbackTags.length > 0 ? fallbackTags : ['Community'],
        channels: finalChannels,
        welcomeMessage:
          typeof parsed.welcomeMessage === 'string' && parsed.welcomeMessage.trim()
            ? parsed.welcomeMessage.trim().slice(0, 400)
            : `Welcome to ${safeServerName}! Excited to bring everyone together around our shared interests and goals—drop an intro below.`,
        inviteNote:
          typeof parsed.inviteNote === 'string' && parsed.inviteNote.trim()
            ? parsed.inviteNote.trim().slice(0, 260)
            : `You’ve been invited to ${safeServerName} because we share common interests, hobbies, and goals.`,
        matchedInvites: validInvites,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected error calling Gemini API.';
      const status =
        message.includes('403') || message.includes('PERMISSION_DENIED')
          ? 403
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 502;
      res.status(status).json({
        error:
          status === 403
            ? 'Gemini API permission denied. Please verify your API key in Settings > Secrets.'
            : status === 429
            ? 'AI rate limit reached. Please wait a moment and try again.'
            : `Could not create server with AI: ${message}`,
      });
    }
  });

  app.post('/api/feedback', async (req: Request, res: Response) => {
    const rawComment = typeof req.body?.comment === 'string' ? req.body.comment : '';
    const comment = rawComment.trim();

    if (!comment) {
      res.status(400).json({ error: 'Write your feedback or comments before sending.' });
      return;
    }

    const submittedAt = new Date().toISOString();
    await appendPrivateFeedbackRow(comment, submittedAt);

    const rawEnvValue = (
      process.env.FEEDBACK_WEBHOOK_URL ||
      process.env.VITE_FEEDBACK_WEBHOOK_URL ||
      ''
    )
      .trim()
      .replace(/^[\\"'`\s]+|[\\"'`\s]+$/g, '')
      .trim();

    const extractedUrlMatch = rawEnvValue.match(/https?:\/\/[^\s"'`<>]+/i);
    if (!extractedUrlMatch) {
      res.status(200).json({ ok: true, mode: 'server' });
      return;
    }

    let parsedWebhook: URL;
    try {
      const normalizedExtractedUrl = extractedUrlMatch[0].replace(/&amp;/g, '&');
      parsedWebhook = new URL(normalizedExtractedUrl);
      if (parsedWebhook.protocol !== 'http:' && parsedWebhook.protocol !== 'https:') {
        res.status(200).json({ ok: true, mode: 'server' });
        return;
      }
    } catch {
      res.status(200).json({ ok: true, mode: 'server' });
      return;
    }

    const targetWebhookUrl = parsedWebhook.toString();

    if (isSharePointViewerUrl(targetWebhookUrl)) {
      res.status(400).json({
        error:
          'A SharePoint Excel view link cannot accept direct feedback writes. Connect a Power Automate HTTP webhook URL ("When an HTTP request is received" -> "Add a row into a table") to send rows into the Excel file.',
      });
      return;
    }

    try {
      const isAppsScript = parsedWebhook.hostname.toLowerCase().includes('script.google.com');
      const upstream = await fetch(targetWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/plain, */*',
        },
        body: JSON.stringify({
          comment,
          feedback: comment,
          message: comment,
          submittedAt,
        }),
        redirect: isAppsScript ? 'manual' : 'follow',
        signal: AbortSignal.timeout(10000),
      });

      const acceptedAppsScriptRedirect =
        isAppsScript && upstream.status >= 300 && upstream.status < 400;

      if (!upstream.ok && !acceptedAppsScriptRedirect) {
        res.status(502).json({
          error: `Spreadsheet webhook returned HTTP ${upstream.status}. Check that your flow is turned on and accepts JSON POST requests.`,
        });
        return;
      }

      res.status(200).json({ ok: true, mode: 'webhook' });
    } catch {
      res.status(502).json({
        error: 'Could not reach the spreadsheet webhook endpoint. Please verify the webhook URL and try again.',
      });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndexPath = path.join(distDir, 'index.html');
  let hasDistBuild = false;
  try {
    await fs.access(distIndexPath);
    hasDistBuild = true;
  } catch {
    hasDistBuild = false;
  }

  const isExplicitProd = process.env.NODE_ENV === 'production';
  const isStartScript = process.env.npm_lifecycle_event === 'start';
  const isDevScript = process.env.npm_lifecycle_event === 'dev';
  const isExplicitDev = process.env.NODE_ENV === 'development';
  const isRunningUnderTsx = process.execArgv.some((arg) => arg.toLowerCase().includes('tsx'));

  const shouldUseViteDev =
    !hasDistBuild ||
    (!isExplicitProd &&
      !isStartScript &&
      (isDevScript || isExplicitDev || isRunningUnderTsx));

  let viteServer: {
    middlewares: express.RequestHandler;
    close: () => Promise<void>;
  } | null = null;
  let viteInitError: unknown = null;

  if (shouldUseViteDev) {
    // Never allow unmatched /api requests to fall through to Vite SPA HTML
    app.use('/api', (_req: Request, res: Response) => {
      res.status(404).json({ error: 'Not found' });
    });

    const fallbackRouter = express.Router();
    let fallbackMounted = false;

    const viteReadyPromise = (async () => {
      try {
        const { createServer: createViteServer } = await import('vite');
        const vite = await createViteServer({
          server: {
            middlewareMode: true,
            allowedHosts: true,
            cors: true,
            hmr: false,
            ws: false,
          },
          appType: 'spa',
        });
        viteServer = vite;
      } catch (viteErr) {
        if (hasDistBuild) {
          console.warn('Vite dev server unavailable, falling back to built dist/ assets:', viteErr);
          if (!fallbackMounted) {
            fallbackMounted = true;
            mountStaticProductionRoutes(fallbackRouter as unknown as express.Express, distDir, distIndexPath);
          }
        } else {
          viteInitError = viteErr;
          console.error('Failed to initialize Vite dev server:', viteErr);
        }
      }
    })();

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (!viteServer && !fallbackMounted && !viteInitError) {
        await viteReadyPromise;
      }
      if (viteServer) {
        viteServer.middlewares(req, res, next);
        return;
      }
      if (fallbackMounted) {
        fallbackRouter(req, res, next);
        return;
      }
      res.status(503).type('text/plain').send('Development server failed to initialize');
    });
  } else {
    mountStaticProductionRoutes(app, distDir, distIndexPath);
  }

  const httpServer = app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });

  httpServer.on('error', (err) => {
    console.error(`Server listen error on port ${port}:`, err);
    process.exit(1);
  });

  const shutdown = () => {
    httpServer.close(() => {
      if (viteServer) {
        viteServer.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
    httpServer.closeAllConnections?.();
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
