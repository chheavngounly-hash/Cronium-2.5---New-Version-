import { Router } from 'express';
import { notify, preview } from '../notifications';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth';
import { query, queryOne, withTransaction } from '../db';
import { asyncHandler, badRequest, forbidden, notFound, parse } from '../http';
import { newId } from '../ids';
import { initialsAvatar } from '../serializers';
import { cursorQuery, decodeCursor, encodeCursor, idParam, imageRef, videoRef } from '../validation';

const reactionKey = z.string().trim().min(1).max(40);
const hashtag = z
  .string()
  .trim()
  .transform((t) => t.replace(/^#+/, ''))
  .pipe(z.string().min(1).max(60));

const createPostSchema = z
  .object({
    content: z.string().trim().max(5000),
    tags: z.array(hashtag).max(20).default([]),
    communityName: z.string().trim().max(120).default(''),
    communityColor: z.string().trim().max(40).default(''),
    mediaType: z.enum(['image', 'video']).optional(),
    mediaUrl: z.string().optional(),
    extra: z.record(z.string(), z.unknown()).optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.content && !v.mediaUrl) {
      ctx.addIssue({ code: 'custom', path: ['content'], message: 'Write something or add a photo before posting.' });
    }
    if (v.mediaUrl) {
      const check = (v.mediaType === 'video' ? videoRef : imageRef).safeParse(v.mediaUrl);
      if (!check.success) ctx.addIssue({ code: 'custom', path: ['mediaUrl'], message: check.error.issues[0].message });
      if (!v.mediaType) ctx.addIssue({ code: 'custom', path: ['mediaType'], message: 'Say whether the media is an image or a video.' });
    }
    if (v.extra && JSON.stringify(v.extra).length > 20_000) {
      ctx.addIssue({ code: 'custom', path: ['extra'], message: 'Too much extra post data.' });
    }
  });

const commentSchema = z.object({
  text: z.string().trim().min(1, 'Write a comment first.').max(2000),
  parentId: idParam.optional(),
  replyToName: z.string().trim().max(100).optional(),
});

/** Columns + aggregates for a post as seen by `$1` (viewer id, '' if signed out). */
const POST_SELECT = `
  SELECT p.*, u.name AS author_name, u.avatar_url AS author_avatar, u.headline AS author_headline,
         COALESCE((SELECT jsonb_object_agg(reaction, n) FROM (
             SELECT reaction, count(*) AS n FROM post_reactions r WHERE r.post_id = p.id GROUP BY reaction
           ) agg), '{}'::jsonb) AS reaction_counts,
         (SELECT reaction FROM post_reactions r WHERE r.post_id = p.id AND r.user_id = $1) AS my_reaction,
         (SELECT count(*) FROM comments c WHERE c.post_id = p.id AND c.deleted_at IS NULL) AS comments_count,
         EXISTS (SELECT 1 FROM saved_posts s WHERE s.post_id = p.id AND s.user_id = $1) AS is_saved
    FROM posts p JOIN users u ON u.id = p.author_id`;

function serializePost(row: any) {
  const counts: Record<string, number> = row.reaction_counts ?? {};
  const likes = Object.values(counts).reduce((a: number, b) => a + Number(b), 0);
  return {
    ...(row.extra ?? {}),
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name,
    authorAvatar: row.author_avatar || initialsAvatar(row.author_name, row.author_id),
    authorHeadline: row.author_headline,
    communityName: row.community_name,
    communityColor: row.community_color || undefined,
    createdAt: new Date(row.created_at).toISOString(),
    content: row.content,
    tags: row.tags,
    mediaType: row.media_type ?? undefined,
    mediaUrl: row.media_url ?? undefined,
    likesCount: likes,
    reactions: counts,
    userReaction: row.my_reaction ?? null,
    comments: [],
    totalCommentsCount: row.comments_count,
    sharesCount: row.shares_count,
    isSaved: row.is_saved,
  };
}

async function loadPost(viewerId: string, postId: string) {
  const row = await queryOne(`${POST_SELECT} WHERE p.id = $2 AND p.deleted_at IS NULL`, [viewerId, postId]);
  return row ? serializePost(row) : null;
}

/**
 * Comment trees for one or more posts. With `previewTop`, only the newest
 * `previewTop` top-level comments per post are returned (with their replies),
 * which is what feed cards show before "View all comments".
 */
async function loadCommentTrees(viewerId: string, postIds: string[], previewTop?: number) {
  const trees = new Map<string, any[]>();
  if (postIds.length === 0) return trees;
  const rows = await query(
    `WITH ranked AS (
       SELECT c.*, row_number() OVER (PARTITION BY c.post_id ORDER BY c.created_at DESC, c.id DESC) AS rn
         FROM comments c
        WHERE c.post_id = ANY($2) AND c.parent_id IS NULL AND c.deleted_at IS NULL
     ),
     chosen AS (
       SELECT * FROM ranked WHERE $3::int IS NULL OR rn <= $3::int
     ),
     wanted AS (
       SELECT id, post_id, parent_id, author_id, text, reply_to_name, created_at FROM chosen
       UNION ALL
       SELECT r.id, r.post_id, r.parent_id, r.author_id, r.text, r.reply_to_name, r.created_at
         FROM comments r JOIN chosen ON r.parent_id = chosen.id
        WHERE r.deleted_at IS NULL
     )
     SELECT w.*, u.name AS author_name, u.avatar_url AS author_avatar, u.headline AS author_headline,
            COALESCE((SELECT jsonb_object_agg(emoji, n) FROM (
                SELECT emoji, count(*) AS n FROM comment_reactions r WHERE r.comment_id = w.id GROUP BY emoji
              ) agg), '{}'::jsonb) AS reaction_counts,
            COALESCE((SELECT array_agg(emoji) FROM comment_reactions r
                       WHERE r.comment_id = w.id AND r.user_id = $1), '{}') AS my_reactions
       FROM wanted w JOIN users u ON u.id = w.author_id
      ORDER BY w.created_at ASC, w.id ASC
      LIMIT 5000`,
    [viewerId, postIds, previewTop ?? null]
  );
  const toItem = (r: any) => {
    const reactions: Record<string, number> = r.reaction_counts;
    const mine: string[] = r.my_reactions;
    return {
      id: r.id,
      authorId: r.author_id,
      authorName: r.author_name,
      authorAvatar: r.author_avatar || initialsAvatar(r.author_name, r.author_id),
      authorHeadline: r.author_headline,
      text: r.text,
      createdAt: new Date(r.created_at).toISOString(),
      likes: Object.values(reactions).reduce((a, b) => a + Number(b), 0),
      hasLiked: mine.length > 0,
      reactions,
      userReactions: mine,
      userReactionEmoji: mine[0] ?? null,
    };
  };
  const byId = new Map<string, any>();
  for (const r of rows) {
    if (r.parent_id) continue;
    const item = { ...toItem(r), replies: [] as any[] };
    byId.set(r.id, item);
    if (!trees.has(r.post_id)) trees.set(r.post_id, []);
    trees.get(r.post_id)!.push(item);
  }
  for (const r of rows) {
    if (!r.parent_id) continue;
    const parent = byId.get(r.parent_id);
    if (parent) parent.replies.push({ ...toItem(r), commentId: r.parent_id, replyToAuthorName: r.reply_to_name ?? undefined });
  }
  // Newest comment first, as the prototype shows them.
  for (const list of trees.values()) list.reverse();
  return trees;
}

async function loadComments(viewerId: string, postId: string) {
  return (await loadCommentTrees(viewerId, [postId])).get(postId) ?? [];
}

export function postsRouter(): Router {
  const router = Router();

  // Feed: newest first, cursor paginated. Filters: author, tag, following, saved, q.
  router.get(
    '/posts',
    asyncHandler(async (req, res) => {
      const viewer = req.userId ?? '';
      const input = parse(
        cursorQuery.extend({
          author: idParam.optional(),
          tag: hashtag.optional(),
          q: z.string().trim().max(200).optional(),
          scope: z.enum(['all', 'following', 'saved']).default('all'),
        }),
        req.query
      );
      if (input.scope !== 'all' && !viewer) throw badRequest('Sign in to see this feed.');
      const params: unknown[] = [viewer];
      const where = ['p.deleted_at IS NULL'];
      const add = (sql: string, value: unknown) => {
        params.push(value);
        where.push(sql.replace('?', `$${params.length}`));
      };
      if (input.author) add('p.author_id = ?', input.author);
      if (input.tag) add('lower(?) = ANY (SELECT lower(t) FROM unnest(p.tags) t)', input.tag);
      if (input.q) add(`(p.content ILIKE ? ESCAPE '\\')`, `%${input.q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`);
      if (input.scope === 'following')
        where.push('(p.author_id = $1 OR p.author_id IN (SELECT followee_id FROM follows WHERE follower_id = $1))');
      if (input.scope === 'saved') where.push('EXISTS (SELECT 1 FROM saved_posts s WHERE s.post_id = p.id AND s.user_id = $1)');
      const cursor = decodeCursor(input.before);
      if (cursor) {
        params.push(cursor.createdAt, cursor.id);
        where.push(`(p.created_at, p.id) < ($${params.length - 1}::timestamptz, $${params.length})`);
      }
      params.push(input.limit + 1);
      const rows = await query(
        `${POST_SELECT} WHERE ${where.join(' AND ')} ORDER BY p.created_at DESC, p.id DESC LIMIT $${params.length}`,
        params
      );
      const page = rows.slice(0, input.limit);
      const last = page[page.length - 1];
      const previews = await loadCommentTrees(viewer, page.map((r) => r.id), 3);
      res.json({
        posts: page.map((r) => ({ ...serializePost(r), comments: previews.get(r.id) ?? [] })),
        nextCursor: rows.length > input.limit && last ? encodeCursor(last.created_at, last.id) : null,
      });
    })
  );

  router.get(
    '/posts/:id',
    asyncHandler(async (req, res) => {
      const post = await loadPost(req.userId ?? '', parse(idParam, req.params.id));
      if (!post) throw notFound('This post was removed or never existed.');
      res.json({ post });
    })
  );

  router.post(
    '/posts',
    requireAuth,
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const input = parse(createPostSchema, req.body);
      // Simple abuse guard: at most 30 posts per hour per person.
      const recent = await queryOne<{ n: number }>(
        `SELECT count(*) AS n FROM posts WHERE author_id = $1 AND created_at > now() - interval '1 hour'`,
        [me]
      );
      if ((recent?.n ?? 0) >= 30) throw badRequest('You have posted a lot in the last hour. Please try again later.');
      const id = newId('post');
      await query(
        `INSERT INTO posts (id, author_id, content, tags, community_name, community_color, media_type, media_url, extra)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          id,
          me,
          input.content,
          Array.from(new Set(input.tags)),
          input.communityName,
          input.communityColor,
          input.mediaUrl ? input.mediaType : null,
          input.mediaUrl || null,
          input.extra ?? {},
        ]
      );
      res.status(201).json({ post: await loadPost(me, id) });
    })
  );

  router.delete(
    '/posts/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const row = await queryOne<{ author_id: string }>('SELECT author_id FROM posts WHERE id = $1 AND deleted_at IS NULL', [id]);
      if (!row) throw notFound('This post was already removed.');
      if (row.author_id !== currentUserId(req)) throw forbidden('You can only delete your own posts.');
      await query('UPDATE posts SET deleted_at = now() WHERE id = $1', [id]);
      res.json({ ok: true });
    })
  );

  async function requirePost(id: string) {
    const row = await queryOne('SELECT id FROM posts WHERE id = $1 AND deleted_at IS NULL', [id]);
    if (!row) throw notFound('This post was removed or never existed.');
  }

  // Set (or change) my reaction on a post.
  router.put(
    '/posts/:id/reaction',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const { reaction } = parse(z.object({ reaction: reactionKey }), req.body);
      await requirePost(id);
      await query(
        `INSERT INTO post_reactions (post_id, user_id, reaction) VALUES ($1, $2, $3)
         ON CONFLICT (post_id, user_id) DO UPDATE SET reaction = EXCLUDED.reaction, created_at = now()`,
        [id, currentUserId(req), reaction]
      );
      const owner = await queryOne<{ author_id: string; content: string }>(
        'SELECT author_id, content FROM posts WHERE id = $1',
        [id]
      );
      if (owner) {
        await notify({
          userId: owner.author_id,
          actorId: currentUserId(req),
          kind: 'reaction',
          title: (name) => `${name} reacted to your post`,
          body: preview(owner.content),
          data: { postId: id },
          dedupeKey: `reaction:${id}:${currentUserId(req)}`,
        });
      }
      res.json({ post: await loadPost(currentUserId(req), id) });
    })
  );

  router.delete(
    '/posts/:id/reaction',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      await query('DELETE FROM post_reactions WHERE post_id = $1 AND user_id = $2', [id, currentUserId(req)]);
      res.json({ post: await loadPost(currentUserId(req), id) });
    })
  );

  router.put(
    '/posts/:id/save',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      await requirePost(id);
      await query('INSERT INTO saved_posts (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
        currentUserId(req),
        id,
      ]);
      res.json({ saved: true });
    })
  );

  router.delete(
    '/posts/:id/save',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      await query('DELETE FROM saved_posts WHERE user_id = $1 AND post_id = $2', [currentUserId(req), id]);
      res.json({ saved: false });
    })
  );

  router.post(
    '/posts/:id/share',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const row = await queryOne<{ shares_count: number }>(
        'UPDATE posts SET shares_count = shares_count + 1 WHERE id = $1 AND deleted_at IS NULL RETURNING shares_count',
        [id]
      );
      if (!row) throw notFound('This post was removed or never existed.');
      res.json({ sharesCount: row.shares_count });
    })
  );

  router.get(
    '/posts/:id/comments',
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      await requirePost(id);
      res.json({ comments: await loadComments(req.userId ?? '', id) });
    })
  );

  router.post(
    '/posts/:id/comments',
    requireAuth,
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const postId = parse(idParam, req.params.id);
      const input = parse(commentSchema, req.body);
      const targets = await withTransaction(async (db) => {
        const post = await queryOne<{ author_id: string }>(
          'SELECT author_id FROM posts WHERE id = $1 AND deleted_at IS NULL FOR SHARE',
          [postId],
          db
        );
        if (!post) throw notFound('This post was removed or never existed.');
        let parentId: string | null = null;
        let parentAuthor: string | null = null;
        if (input.parentId) {
          const parent = await queryOne<{ id: string; parent_id: string | null }>(
            'SELECT id, parent_id FROM comments WHERE id = $1 AND post_id = $2 AND deleted_at IS NULL',
            [input.parentId, postId],
            db
          );
          if (!parent) throw notFound('That comment was removed.');
          parentAuthor =
            (await queryOne<{ author_id: string }>('SELECT author_id FROM comments WHERE id = $1', [input.parentId], db))
              ?.author_id ?? null;
          // Replies stay one level deep, like the prototype.
          parentId = parent.parent_id ?? parent.id;
        }
        await query(
          `INSERT INTO comments (id, post_id, author_id, parent_id, reply_to_name, text) VALUES ($1, $2, $3, $4, $5, $6)`,
          [newId('cmt'), postId, me, parentId, input.replyToName ?? null, input.text],
          db
        );
        return { postAuthor: post.author_id, parentAuthor };
      });
      const body = preview(input.text);
      if (targets.parentAuthor && targets.parentAuthor !== targets.postAuthor) {
        await notify({
          userId: targets.parentAuthor,
          actorId: me,
          kind: 'reply',
          title: (name) => `${name} replied to your comment`,
          body,
          data: { postId },
        });
      }
      await notify({
        userId: targets.postAuthor,
        actorId: me,
        kind: targets.parentAuthor ? 'reply' : 'comment',
        title: (name) => `${name} commented on your post`,
        body,
        data: { postId },
      });
      res.status(201).json({ comments: await loadComments(me, postId) });
    })
  );

  router.delete(
    '/comments/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const row = await queryOne<{ author_id: string; post_id: string; post_author: string }>(
        `SELECT c.author_id, c.post_id, p.author_id AS post_author
           FROM comments c JOIN posts p ON p.id = c.post_id WHERE c.id = $1 AND c.deleted_at IS NULL`,
        [id]
      );
      if (!row) throw notFound('This comment was already removed.');
      const me = currentUserId(req);
      // Comment authors and the post's author may remove a comment.
      if (row.author_id !== me && row.post_author !== me) throw forbidden('You can only delete your own comments.');
      await query('UPDATE comments SET deleted_at = now() WHERE id = $1 OR parent_id = $1', [id]);
      res.json({ comments: await loadComments(me, row.post_id) });
    })
  );

  // Toggle one emoji reaction on a comment or reply.
  router.post(
    '/comments/:id/reactions',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = parse(idParam, req.params.id);
      const { emoji } = parse(z.object({ emoji: reactionKey }), req.body);
      const me = currentUserId(req);
      const comment = await queryOne<{ post_id: string }>(
        'SELECT post_id FROM comments WHERE id = $1 AND deleted_at IS NULL',
        [id]
      );
      if (!comment) throw notFound('That comment was removed.');
      const removed = await query('DELETE FROM comment_reactions WHERE comment_id = $1 AND user_id = $2 AND emoji = $3 RETURNING 1', [
        id,
        me,
        emoji,
      ]);
      if (removed.length === 0) {
        await query('INSERT INTO comment_reactions (comment_id, user_id, emoji) VALUES ($1, $2, $3)', [id, me, emoji]);
      }
      res.json({ comments: await loadComments(me, comment.post_id) });
    })
  );

  return router;
}
