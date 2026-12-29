import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import helmet from 'helmet';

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
  // Trust only the hosting provider's proxy hops (default 1), so visitors can't
  // fake their IP address to get around sign-in rate limits.
  const proxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 1);
  app.set('trust proxy', Number.isInteger(proxyHops) && proxyHops >= 0 ? proxyHops : 1);
  app.disable('x-powered-by');
  const port = resolvePort();

  const isProduction = process.env.NODE_ENV === 'production';

  app.use(
    helmet({
      // Allow the preview iframe while keeping strict production CSP.
      frameguard: false,
      contentSecurityPolicy: isProduction
        ? {
            useDefaults: true,
            directives: {
              'img-src': ["'self'", 'data:', 'blob:', 'https:'],
              'media-src': ["'self'", 'data:', 'blob:', 'https:'],
              'connect-src': [
                "'self'",
                'https://firestore.googleapis.com',
                'https://*.googleapis.com',
                'https://*.firebaseio.com',
                'wss://*.firebaseio.com',
                'https://*.firebaseapp.com',
                'https://*.gstatic.com',
              ],
              'font-src': ["'self'", 'data:', 'https:'],
              'style-src': ["'self'", "'unsafe-inline'", 'https:'],
              'script-src': [
                "'self'",
                "'unsafe-inline'",
                'https://apis.google.com',
                'https://*.gstatic.com',
              ],
              'frame-src': ["'self'", 'https:'],
              'frame-ancestors': [
                "'self'",
                'https://aistudio.google.com',
                'https://*.google.com',
                'https://*.googleusercontent.com',
                'https://*.run.app',
              ],
              'upgrade-insecure-requests': [],
            },
          }
        : false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      hsts: isProduction,
    })
  );

  app.use('/api/ai/agent-chat', express.json({ limit: '25mb' }));
  app.use(express.json({ limit: '2mb' }));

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

    if (
      interests.length === 0 &&
      hobbies.length === 0 &&
      goals.length === 0 &&
      rawPrompt.length === 0
    ) {
      res.status(400).json({
        error: 'Please select at least one Trending Topic or add Details before generating a nest.',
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
      .map((c: Record<string, unknown>) => ({
        id: typeof c.id === 'string' ? c.id.trim().slice(0, 80) : '',
        name: typeof c.name === 'string' ? c.name.trim().slice(0, 80) : '',
        role: typeof c.role === 'string' ? c.role.trim().slice(0, 100) : '',
        company: typeof c.company === 'string' ? c.company.trim().slice(0, 100) : '',
        location: typeof c.location === 'string' ? c.location.trim().slice(0, 80) : '',
        bio: typeof c.bio === 'string' ? c.bio.trim().slice(0, 200) : '',
        skills: sanitizeStringList(c.skills, 8),
      }))
      .filter((c: CandidateInput) => c.id && c.name);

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

  // In-memory map of client chat sessionId -> server-verified Gemini interactionId & model
  const agentSessions = new Map<
    string,
    { interactionId: string; model: string; updatedAt: number }
  >();
  const MAX_AGENT_SESSIONS = 400;
  let searchToolQuotaBlockedUntil = 0;
  let hydrogenHighDemandUntil = 0;

  const pruneAgentSessions = () => {
    if (agentSessions.size <= MAX_AGENT_SESSIONS) return;
    const entries = Array.from(agentSessions.entries()).sort(
      (a, b) => a[1].updatedAt - b[1].updatedAt
    );
    const toRemove = entries.length - Math.floor(MAX_AGENT_SESSIONS * 0.75);
    for (let i = 0; i < toRemove; i++) {
      agentSessions.delete(entries[i][0]);
    }
  };

  interface AgentHistoryTurn {
    role: 'user' | 'assistant';
    text: string;
  }

  interface AgentSource {
    title: string;
    url: string;
  }

  app.post('/api/ai/agent-chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!rawMessage) {
      res.status(400).json({ error: 'Please enter a message to send.' });
      return;
    }
    const message = rawMessage.slice(0, 4000);

    const rawSessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    const sessionId = rawSessionId.slice(0, 80);

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history: AgentHistoryTurn[] = rawHistory
      .filter(
        (item: unknown): item is { role: unknown; text: unknown } =>
          Boolean(item && typeof item === 'object')
      )
      .map((item: { role: unknown; text: unknown }): AgentHistoryTurn | null => {
        const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
        const text = typeof item.text === 'string' ? item.text.trim().slice(0, 3000) : '';
        if (!role || !text) return null;
        return { role, text };
      })
      .filter((item: AgentHistoryTurn | null): item is AgentHistoryTurn => item !== null)
      .slice(-16);

    const rawContext =
      req.body?.appContext && typeof req.body.appContext === 'object' ? req.body.appContext : {};
    const userName =
      typeof rawContext.userName === 'string' && rawContext.userName.trim()
        ? rawContext.userName.trim().slice(0, 60)
        : 'jennies';
    const userPlan =
      typeof rawContext.userPlan === 'string' && rawContext.userPlan.trim()
        ? rawContext.userPlan.trim().slice(0, 20)
        : 'free';

    const sanitizeList = (value: unknown, maxItems = 12, maxLen = 80): string[] =>
      Array.isArray(value)
        ? value
            .filter((item): item is string => typeof item === 'string' && Boolean(item.trim()))
            .map((item) => item.trim().slice(0, maxLen))
            .slice(0, maxItems)
        : [];

    const joinedNests = sanitizeList(rawContext.joinedNests, 15, 100);
    const availableNests = sanitizeList(rawContext.availableNests, 15, 100);
    const currentGoals = sanitizeList(rawContext.goals, 10, 80);
    const currentInterests = sanitizeList(rawContext.interests, 10, 80);
    const currentHobbies = sanitizeList(rawContext.hobbies, 10, 80);

    const buildSystemInstruction = (useSearchTool: boolean) =>
      [
        `You are Rust AI, a real, dynamic, and helpful AI assistant powered by Gemini inside the Cronium app.`,
        `You seamlessly help the user with BOTH:`,
        `1. Questions relevant to Cronium — discovering or creating Nests (communities), navigating Home (AI Community Matchmaker), Nests (channels, sub-nests, events, workshops, live rooms), Seeds (social feed posts, photos, videos), Profile (Executive Profile, Profile Insights, Offline Storage, Account Protection, Settings), brainstorming posts, or interpreting their matches and goals.`,
        `2. Questions completely unrelated to Cronium — general knowledge, science, coding, math, travel, career advice, writing, brainstorming, everyday life, and current topics.`,
        ``,
        `Behavior guidelines:`,
        `- Be warm, clear, direct, and genuinely useful. Use clean formatting (short paragraphs, bullet points, or concise code blocks when helpful).`,
        useSearchTool
          ? `- Use Google Search dynamically whenever the user asks about live/recent information, facts you want to verify, current events, weather, places, or external web topics.`
          : `- Answer directly from your knowledge without invoking external web search tools. If the user asks for up-to-the-minute live news or real-time prices, provide helpful context from your knowledge and briefly note that live web search is not attached on this turn.`,
        `- Never refuse a general question just because it is unrelated to Cronium, and never force Cronium into unrelated answers.`,
        `- Keep answers concise and easy to read on mobile, expanding in detail when the user asks for depth.`,
        ``,
        `Current Cronium user context (use only when relevant to the user's question):`,
        `- Display name: ${userName}`,
        `- Plan tier: ${userPlan}`,
        joinedNests.length > 0
          ? `- Joined Nests: ${joinedNests.join(', ')}`
          : `- Joined Nests: None joined yet`,
        availableNests.length > 0
          ? `- Recommended/Available Nests on Home: ${availableNests.join(', ')}`
          : '',
        currentGoals.length > 0 ? `- Selected Right Now goals: ${currentGoals.join(', ')}` : '',
        currentInterests.length > 0 ? `- Selected Topics: ${currentInterests.join(', ')}` : '',
        currentHobbies.length > 0 ? `- Selected Offline & Fun hobbies: ${currentHobbies.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n');

    const buildStatelessInput = () => {
      if (history.length === 0) return message;
      return [
        ...history.map((turn) => ({
          type: turn.role === 'user' ? ('user_input' as const) : ('model_output' as const),
          content: [{ type: 'text' as const, text: turn.text }],
        })),
        {
          type: 'user_input' as const,
          content: [{ type: 'text' as const, text: message }],
        },
      ];
    };

    const existingSession = sessionId ? agentSessions.get(sessionId) : undefined;
    let sseStarted = false;
    let textEmitted = false;
    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const sendSse = (payload: Record<string, unknown>) => {
      if (clientClosed || res.writableEnded) return;
      if (!sseStarted) {
        sseStarted = true;
        res.status(200);
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
      }
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const extractErrorInfo = (err: unknown): { status: number; message: string } => {
      const rec = err && typeof err === 'object' ? (err as Record<string, unknown>) : {};
      const rawStatus = typeof rec.status === 'number' ? rec.status : 0;
      const rawMsg = err instanceof Error ? err.message : String(err ?? 'Unexpected Gemini API error');
      const compactMsg = rawMsg.replace(/\s+/g, ' ').trim();
      const lower = compactMsg.toLowerCase();

      const status =
        rawStatus ||
        (lower.includes('403') || lower.includes('permission')
          ? 403
          : lower.includes('429') || lower.includes('quota') || lower.includes('too_many_requests')
          ? 429
          : lower.includes('503') || lower.includes('service_unavailable') || lower.includes('high demand')
          ? 503
          : lower.includes('404') || lower.includes('not_found')
          ? 404
          : 502);

      return { status, message: compactMsg };
    };

    const extractInteractionSteps = (
      interactionObj: unknown,
      onText: (text: string) => void,
      onSource: (url?: string, title?: string) => void
    ) => {
      if (!interactionObj || typeof interactionObj !== 'object') return;
      const interactionRec = interactionObj as {
        output_text?: unknown;
        steps?: unknown[];
        outputs?: unknown[];
      };

      const stepList = Array.isArray(interactionRec.steps)
        ? interactionRec.steps
        : Array.isArray(interactionRec.outputs)
        ? interactionRec.outputs
        : [];

      let extractedText = '';
      for (const stepItem of stepList) {
        if (!stepItem || typeof stepItem !== 'object') continue;
        const rec = stepItem as {
          type?: string;
          content?: Array<{
            type?: string;
            text?: string;
            annotations?: Array<{ type?: string; url?: string; title?: string }>;
          }>;
          result?: Array<{ url?: string; title?: string }>;
        };
        if (rec.type === 'model_output' && Array.isArray(rec.content)) {
          for (const block of rec.content) {
            if (block?.type === 'text') {
              if (typeof block.text === 'string' && block.text) {
                extractedText += block.text;
              }
              if (Array.isArray(block.annotations)) {
                for (const ann of block.annotations) {
                  if (ann?.type === 'url_citation') {
                    onSource(ann.url, ann.title);
                  }
                }
              }
            }
          }
        } else if (rec.type === 'google_search_result' && Array.isArray(rec.result)) {
          for (const item of rec.result) {
            onSource(item?.url, item?.title);
          }
        }
      }

      if (!extractedText && typeof interactionRec.output_text === 'string' && interactionRec.output_text) {
        extractedText = interactionRec.output_text;
      }

      if (extractedText) {
        onText(extractedText);
      }
    };

    const runStream = async (
      model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite',
      useSearchTool: boolean,
      previousInteractionId?: string
    ) => {
      const stream = await ai.interactions.create(
        {
          model,
          input: previousInteractionId ? message : buildStatelessInput(),
          ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
          system_instruction: buildSystemInstruction(useSearchTool),
          ...(useSearchTool ? { tools: [{ type: 'google_search' }] } : {}),
          ...(model === 'gemini-4-hydrogen'
            ? { generation_config: { thinking_level: 'low' as const } }
            : {}),
          stream: true,
        },
        {
          retries: { strategy: 'none' },
          timeout_ms: 25000,
        }
      );

      let latestInteractionId = previousInteractionId || '';
      let streamedText = '';
      let lastStreamError = '';
      const sourcesMap = new Map<string, AgentSource>();
      const searchedQueriesSet = new Set<string>();

      const addSource = (rawUrl?: string, rawTitle?: string) => {
        if (!rawUrl || typeof rawUrl !== 'string') return;
        const trimmedUrl = rawUrl.trim();
        if (!/^https?:\/\//i.test(trimmedUrl)) return;
        if (!sourcesMap.has(trimmedUrl)) {
          let fallbackTitle = trimmedUrl;
          try {
            fallbackTitle = new URL(trimmedUrl).hostname.replace(/^www\./, '');
          } catch {
            // keep raw url
          }
          sourcesMap.set(trimmedUrl, {
            url: trimmedUrl,
            title:
              typeof rawTitle === 'string' && rawTitle.trim()
                ? rawTitle.trim().slice(0, 120)
                : fallbackTitle,
          });
        }
      };

      const extractQueries = (args: unknown): string[] => {
        if (!args || typeof args !== 'object') return [];
        const record = args as Record<string, unknown>;
        if (Array.isArray(record.queries)) {
          return record.queries
            .filter((q): q is string => typeof q === 'string' && Boolean(q.trim()))
            .map((q) => q.trim());
        }
        if (typeof record.query === 'string' && record.query.trim()) {
          return [record.query.trim()];
        }
        return [];
      };

      for await (const event of stream) {
        if (clientClosed) break;

        if (event.event_type === 'interaction.created') {
          if (event.interaction?.id) {
            latestInteractionId = event.interaction.id;
          }
          continue;
        }

        if (event.event_type === 'step.start') {
          const step = event.step;
          if (step?.type === 'thought') {
            sendSse({ type: 'status', phase: 'thinking', label: 'Thinking...' });
          } else if (step?.type === 'google_search_call') {
            const queries = extractQueries(step.arguments);
            queries.forEach((q) => searchedQueriesSet.add(q));
            const firstQuery = queries[0];
            sendSse({
              type: 'status',
              phase: 'searching',
              label: firstQuery ? `Searching "${firstQuery}"...` : 'Searching the web...',
              queries,
            });
          } else if (step?.type === 'google_search_result' && Array.isArray(step.result)) {
            for (const item of step.result) {
              if (item && typeof item === 'object') {
                const rec = item as { url?: string; title?: string };
                addSource(rec.url, rec.title);
              }
            }
          }
          continue;
        }

        if (event.event_type === 'step.delta') {
          const delta = event.delta;
          if (delta.type === 'text' && delta.text) {
            streamedText += delta.text;
            textEmitted = true;
            sendSse({ type: 'delta', text: delta.text });
          } else if (delta.type === 'text_annotation_delta' && Array.isArray(delta.annotations)) {
            for (const ann of delta.annotations) {
              if (ann && ann.type === 'url_citation') {
                addSource(ann.url, ann.title);
              }
            }
          } else if (delta.type === 'google_search_call') {
            const queries = extractQueries(delta.arguments);
            if (queries.length > 0) {
              queries.forEach((q) => searchedQueriesSet.add(q));
              sendSse({
                type: 'status',
                phase: 'searching',
                label: `Searching "${queries[0]}"...`,
                queries,
              });
            }
          } else if (delta.type === 'google_search_result' && Array.isArray(delta.result)) {
            for (const item of delta.result) {
              if (item && typeof item === 'object') {
                const rec = item as { url?: string; title?: string };
                addSource(rec.url, rec.title);
              }
            }
          }
          continue;
        }

        if (event.event_type === 'interaction.completed') {
          if (event.interaction?.id) {
            latestInteractionId = event.interaction.id;
          }
          const completedStatus = (event.interaction as unknown as { status?: string })?.status;
          extractInteractionSteps(
            event.interaction,
            (fallbackText) => {
              if (!streamedText && fallbackText) {
                streamedText = fallbackText;
                textEmitted = true;
                sendSse({ type: 'delta', text: fallbackText });
              }
            },
            addSource
          );
          if (completedStatus === 'failed' && !streamedText.trim()) {
            lastStreamError = 'INTERACTION_FAILED';
          }
          continue;
        }

        if (event.event_type === 'error') {
          lastStreamError = event.error?.message || 'The Gemini agent encountered an error.';
          continue;
        }
      }

      if (!clientClosed && !streamedText.trim()) {
        throw new Error(lastStreamError || 'EMPTY_STREAM_OUTPUT');
      }

      if (sessionId && latestInteractionId) {
        agentSessions.set(sessionId, {
          interactionId: latestInteractionId,
          model,
          updatedAt: Date.now(),
        });
        pruneAgentSessions();
      }

      sendSse({
        type: 'done',
        sources: Array.from(sourcesMap.values()).slice(0, 6),
        searchedQueries: Array.from(searchedQueriesSet).slice(0, 4),
      });
    };

    const runNonStreamFallback = async (
      model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite'
    ) => {
      const interaction = await ai.interactions.create(
        {
          model,
          input: buildStatelessInput(),
          system_instruction: buildSystemInstruction(false),
          ...(model === 'gemini-4-hydrogen'
            ? { generation_config: { thinking_level: 'low' as const } }
            : {}),
        },
        {
          retries: { strategy: 'none' },
          timeout_ms: 25000,
        }
      );

      let fullText = '';
      const sourcesMap = new Map<string, AgentSource>();
      extractInteractionSteps(
        interaction,
        (extracted) => {
          fullText = extracted;
        },
        (rawUrl, rawTitle) => {
          if (!rawUrl || !/^https?:\/\//i.test(rawUrl.trim())) return;
          const trimmedUrl = rawUrl.trim();
          if (!sourcesMap.has(trimmedUrl)) {
            sourcesMap.set(trimmedUrl, {
              url: trimmedUrl,
              title: rawTitle?.trim() || trimmedUrl,
            });
          }
        }
      );

      if (!fullText.trim()) {
        throw new Error('EMPTY_STREAM_OUTPUT');
      }

      if (clientClosed) return;
      textEmitted = true;
      sendSse({ type: 'delta', text: fullText });

      if (sessionId && interaction.id) {
        agentSessions.set(sessionId, {
          interactionId: interaction.id,
          model,
          updatedAt: Date.now(),
        });
        pruneAgentSessions();
      }

      sendSse({
        type: 'done',
        sources: Array.from(sourcesMap.values()).slice(0, 6),
        searchedQueries: [],
      });
    };

    const isEmptyOrFailedOutput = (msg: string) =>
      msg === 'EMPTY_STREAM_OUTPUT' || msg === 'INTERACTION_FAILED';

    const now = Date.now();
    const wantsLiveSearch =
      now >= searchToolQuotaBlockedUntil &&
      /\b(news|today|latest|current|recent|trending|weather|price|score|release|2025|2026|this week|right now|live)\b/i.test(
        message
      );

    interface AgentAttempt {
      model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite';
      useSearch: boolean;
      previousInteractionId?: string;
    }

    const attempts: AgentAttempt[] = [];
    const canTryHydrogen = now >= hydrogenHighDemandUntil;

    const getMatchingPrevId = (model: string): string | undefined =>
      existingSession && existingSession.model === model && history.length > 0
        ? existingSession.interactionId
        : undefined;

    if (canTryHydrogen) {
      if (wantsLiveSearch) {
        attempts.push({
          model: 'gemini-4-hydrogen',
          useSearch: true,
          previousInteractionId: getMatchingPrevId('gemini-4-hydrogen'),
        });
      }
      attempts.push({
        model: 'gemini-4-hydrogen',
        useSearch: false,
        previousInteractionId: getMatchingPrevId('gemini-4-hydrogen'),
      });
    }

    if (wantsLiveSearch && !canTryHydrogen) {
      attempts.push({
        model: 'gemini-3.5-flash-lite',
        useSearch: true,
        previousInteractionId: getMatchingPrevId('gemini-3.5-flash-lite'),
      });
    }
    attempts.push({
      model: 'gemini-3.5-flash-lite',
      useSearch: false,
      previousInteractionId: getMatchingPrevId('gemini-3.5-flash-lite'),
    });

    let lastErrorInfo: { status: number; message: string } | null = null;
    let succeeded = false;

    for (let i = 0; i < attempts.length; i++) {
      if (clientClosed) break;
      const attempt = attempts[i];
      if (attempt.useSearch && Date.now() < searchToolQuotaBlockedUntil) {
        continue;
      }
      if (attempt.model === 'gemini-4-hydrogen' && Date.now() < hydrogenHighDemandUntil) {
        continue;
      }

      try {
        await runStream(attempt.model, attempt.useSearch, attempt.previousInteractionId);
        succeeded = true;
        break;
      } catch (err: unknown) {
        const info = extractErrorInfo(err);
        lastErrorInfo = info;

        // If actual response text already streamed to the client, do not duplicate output
        if (textEmitted || clientClosed) {
          break;
        }

        // If Google Search tool returned 429 or empty/failed stream, cool down search and retry cleanly
        if (
          attempt.useSearch &&
          (info.status === 429 || isEmptyOrFailedOutput(info.message))
        ) {
          searchToolQuotaBlockedUntil = Date.now() + 15 * 60_000;
          continue;
        }

        // If a cached previous_interaction_id expired or returned empty, retry same model statelessly
        if (
          attempt.previousInteractionId &&
          (info.status === 400 || info.status === 404 || isEmptyOrFailedOutput(info.message))
        ) {
          if (sessionId) agentSessions.delete(sessionId);
          try {
            await runStream(attempt.model, attempt.useSearch, undefined);
            succeeded = true;
            break;
          } catch (statelessErr: unknown) {
            lastErrorInfo = extractErrorInfo(statelessErr);
          }
        }

        // Cache cooldown when gemini-4-hydrogen returns 503/429 (longer for daily quota)
        if (
          attempt.model === 'gemini-4-hydrogen' &&
          (lastErrorInfo.status === 503 || lastErrorInfo.status === 429)
        ) {
          const isDailyQuota =
            lastErrorInfo.status === 429 &&
            /per day|quota|limit:/i.test(lastErrorInfo.message);
          hydrogenHighDemandUntil = Date.now() + (isDailyQuota ? 15 * 60_000 : 60_000);
          continue;
        }

        // On the fallback model, retry once cleanly if hit by a transient 503 or empty/failed stream
        if (
          attempt.model === 'gemini-3.5-flash-lite' &&
          (lastErrorInfo.status === 503 || isEmptyOrFailedOutput(lastErrorInfo.message))
        ) {
          await new Promise((resolve) => setTimeout(resolve, 450));
          if (!clientClosed) {
            try {
              await runNonStreamFallback('gemini-3.5-flash-lite');
              succeeded = true;
              break;
            } catch (retryErr: unknown) {
              lastErrorInfo = extractErrorInfo(retryErr);
            }
          }
        }

        // Don't retry permission/auth errors across models
        if (lastErrorInfo.status === 403 || lastErrorInfo.status === 401) {
          break;
        }
      }
    }

    if (succeeded) {
      if (!clientClosed && !res.writableEnded) {
        res.end();
      }
      return;
    }

    const finalStatus = lastErrorInfo?.status || 502;
    const finalRawMsg = lastErrorInfo?.message || 'Unexpected Gemini API error';
    console.warn(`[agent-chat] Gemini request failed (${finalStatus}): ${finalRawMsg.slice(0, 200)}`);

    const userFacingError =
      finalStatus === 403
        ? 'Gemini API permission denied. Please verify your API key in Settings > Secrets.'
        : finalStatus === 429
        ? 'Gemini rate limit reached. Please wait a moment and try again.'
        : finalStatus === 503
        ? 'Gemini is experiencing high demand right now. Please try again in a moment.'
        : 'Could not reach the Gemini assistant right now. Please try again.';

    if (sseStarted) {
      sendSse({ type: 'error', message: userFacingError });
      if (!res.writableEnded) res.end();
    } else if (!clientClosed && !res.writableEnded) {
      res.status(finalStatus).json({ error: userFacingError });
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

  const standaloneHtmlPath = path.resolve(__dirname, 'cronium.html');
  app.get('/cronium.html', async (_req: Request, res: Response) => {
    try {
      await fs.access(standaloneHtmlPath);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.sendFile(standaloneHtmlPath);
    } catch {
      res.status(404).type('text/plain').send('Standalone cronium.html has not been built yet.');
    }
  });

  app.get('/download/cronium.html', async (_req: Request, res: Response) => {
    try {
      await fs.access(standaloneHtmlPath);
      res.download(standaloneHtmlPath, 'cronium.html');
    } catch {
      res.status(404).type('text/plain').send('Standalone cronium.html has not been built yet.');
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
    let viteReadyPromise: Promise<void> | null = null;

    const ensureViteStarted = () => {
      if (viteReadyPromise) return viteReadyPromise;
      viteReadyPromise = (async () => {
        try {
          const { createServer: createViteServer } = await import('vite');
          const vite = await createViteServer({
            server: {
              middlewareMode: true,
              allowedHosts: true,
              cors: true,
              hmr: false,
              ws: false,
              watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
            },
            appType: 'spa',
          });
          viteServer = vite;
        } catch (viteErr) {
          if (hasDistBuild) {
            console.warn('Vite dev server unavailable, falling back to built dist/ assets:', viteErr);
            if (!fallbackMounted) {
              fallbackMounted = true;
              mountStaticProductionRoutes(
                fallbackRouter as unknown as express.Express,
                distDir,
                distIndexPath
              );
            }
          } else {
            viteInitError = viteErr;
            console.error('Failed to initialize Vite dev server:', viteErr);
          }
        }
      })();
      return viteReadyPromise;
    };

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      if (!viteServer && !fallbackMounted && !viteInitError) {
        await ensureViteStarted();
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

    // Warm up Vite right after the HTTP server starts listening so port binding is never delayed
    setImmediate(() => {
      void ensureViteStarted();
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

  let shuttingDown = false;
  const shutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    const forceTimer = setTimeout(() => {
      process.exit(0);
    }, 1500);

    httpServer.close(() => {
      if (viteServer) {
        viteServer
          .close()
          .catch(() => undefined)
          .finally(() => {
            clearTimeout(forceTimer);
            process.exit(0);
          });
      } else {
        clearTimeout(forceTimer);
        process.exit(0);
      }
    });
    httpServer.closeIdleConnections?.();
    httpServer.closeAllConnections?.();
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
