import { Router } from 'express';
import { z } from 'zod';
import { currentUserId, requireAuth } from '../auth';
import { query, queryOne, withTransaction } from '../db';
import { asyncHandler, badRequest, forbidden, notFound, parse } from '../http';
import { newId } from '../ids';
import { publish } from '../realtime';
import { initialsAvatar, presence } from '../serializers';
import { cursorQuery, decodeCursor, encodeCursor, idParam } from '../validation';

const attachmentSchema = z
  .object({
    type: z.enum(['image', 'file', 'code', 'document']),
    name: z.string().trim().min(1).max(200),
    url: z.string().max(3_000_000).optional(),
    size: z.string().max(40).optional(),
    fileExtension: z.string().max(20).optional(),
    codeSnippet: z
      .union([z.string().max(20_000), z.object({ language: z.string().max(40), code: z.string().max(20_000) })])
      .optional(),
  })
  .refine(
    (a) =>
      !a.url ||
      /^https:\/\/\S+$/i.test(a.url) ||
      /^data:(image\/(png|jpe?g|webp|gif)|application\/pdf|text\/plain);base64,[A-Za-z0-9+/=]+$/.test(a.url),
    { message: 'That attachment type is not supported.', path: ['url'] }
  );

const sendSchema = z
  .object({
    text: z.string().max(4000).default(''),
    replyToId: idParam.optional(),
    attachment: attachmentSchema.optional(),
    clientId: z.string().max(100).optional(),
  })
  .refine((m) => m.text.trim().length > 0 || m.attachment, { message: 'Write a message first.', path: ['text'] });

async function requireMember(conversationId: string, userId: string) {
  const row = await queryOne('SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2', [
    conversationId,
    userId,
  ]);
  if (!row) throw notFound('We could not find that conversation.');
}

async function memberIds(conversationId: string): Promise<string[]> {
  const rows = await query<{ user_id: string }>(
    'SELECT user_id FROM conversation_members WHERE conversation_id = $1',
    [conversationId]
  );
  return rows.map((r) => r.user_id);
}

const MESSAGE_SELECT = `
  SELECT m.*, u.name AS sender_name, u.avatar_url AS sender_avatar,
         r.text AS ref_text, ru.name AS ref_sender_name,
         COALESCE((SELECT jsonb_agg(jsonb_build_object('emoji', emoji, 'count', n, 'users', users)) FROM (
             SELECT emoji, count(*) AS n, array_agg(user_id) AS users
               FROM message_reactions mr WHERE mr.message_id = m.id GROUP BY emoji
           ) agg), '[]'::jsonb) AS reactions
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    LEFT JOIN messages r ON r.id = m.reply_to_id
    LEFT JOIN users ru ON ru.id = r.sender_id`;

function serializeMessage(row: any, otherLastRead?: Date | null) {
  const created = new Date(row.created_at);
  const deleted = Boolean(row.deleted_at);
  return {
    id: row.id,
    chatId: row.conversation_id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderAvatar: row.sender_avatar || initialsAvatar(row.sender_name, row.sender_id),
    text: deleted ? '' : row.text,
    createdAt: created.getTime(),
    createdAtIso: created.toISOString(),
    status: otherLastRead && new Date(otherLastRead) >= created ? 'read' : 'delivered',
    reference: row.reply_to_id && row.ref_sender_name
      ? { id: row.reply_to_id, senderName: row.ref_sender_name, text: row.ref_text ?? '' }
      : undefined,
    reactions: deleted ? [] : row.reactions,
    attachment: deleted ? undefined : row.attachment ?? undefined,
    isDeleted: deleted,
    isEdited: Boolean(row.edited_at),
  };
}

async function loadMessage(id: string) {
  const row = await queryOne(`${MESSAGE_SELECT} WHERE m.id = $1`, [id]);
  return row ? serializeMessage(row) : null;
}

const CONVERSATION_LIST = `
  SELECT c.id, c.updated_at, me.is_pinned, me.last_read_at,
         o.id AS other_id, o.name AS other_name, o.avatar_url AS other_avatar, o.headline AS other_headline,
         o.bio AS other_bio, o.last_seen_at AS other_last_seen,
         lm.text AS last_text, lm.created_at AS last_at, lm.sender_id AS last_sender, lm.deleted_at AS last_deleted,
         lm.attachment AS last_attachment,
         (SELECT count(*) FROM messages m WHERE m.conversation_id = c.id AND m.sender_id <> $1
             AND m.created_at > me.last_read_at AND m.deleted_at IS NULL) AS unread_count
    FROM conversation_members me
    JOIN conversations c ON c.id = me.conversation_id
    JOIN conversation_members om ON om.conversation_id = c.id AND om.user_id <> $1
    JOIN users o ON o.id = om.user_id
    LEFT JOIN LATERAL (
      SELECT text, created_at, sender_id, deleted_at, attachment FROM messages m
       WHERE m.conversation_id = c.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1
    ) lm ON TRUE
   WHERE me.user_id = $1 AND c.kind = 'direct'`;

function serializeConversation(row: any) {
  const preview = row.last_deleted
    ? 'Message deleted'
    : row.last_text || (row.last_attachment ? `Sent ${row.last_attachment.type === 'image' ? 'a photo' : 'a file'}` : '');
  return {
    id: row.id,
    user: {
      id: row.other_id,
      name: row.other_name,
      avatar: row.other_avatar || initialsAvatar(row.other_name, row.other_id),
      status: presence(row.other_last_seen),
      customStatus: row.other_headline,
      bio: row.other_bio,
    },
    lastMessage: preview,
    lastMessageAt: row.last_at ? new Date(row.last_at).toISOString() : null,
    unreadCount: row.unread_count,
    isPinned: row.is_pinned,
  };
}

export function conversationsRouter(): Router {
  const router = Router();
  router.use('/conversations', requireAuth);
  router.use('/messages', requireAuth);

  router.get(
    '/conversations',
    asyncHandler(async (req, res) => {
      const rows = await query(
        `${CONVERSATION_LIST} ORDER BY me.is_pinned DESC, COALESCE(lm.created_at, c.created_at) DESC LIMIT 200`,
        [currentUserId(req)]
      );
      res.json({ conversations: rows.map(serializeConversation) });
    })
  );

  // Open (or create) the one-to-one conversation with another person.
  router.post(
    '/conversations/direct',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const { userId } = parse(z.object({ userId: idParam }), req.body);
      if (userId === me) throw badRequest('You cannot message yourself.');
      const other = await queryOne('SELECT 1 FROM users WHERE id = $1', [userId]);
      if (!other) throw notFound('We could not find that person.');
      const key = [me, userId].sort().join(':');
      const conversationId = await withTransaction(async (db) => {
        const existing = await queryOne<{ id: string }>('SELECT id FROM conversations WHERE direct_key = $1', [key], db);
        if (existing) return existing.id;
        const id = newId('conv');
        const inserted = await queryOne<{ id: string }>(
          `INSERT INTO conversations (id, direct_key) VALUES ($1, $2)
           ON CONFLICT (direct_key) DO NOTHING RETURNING id`,
          [id, key],
          db
        );
        if (!inserted) {
          // Another request created it at the same moment.
          return (await queryOne<{ id: string }>('SELECT id FROM conversations WHERE direct_key = $1', [key], db))!.id;
        }
        await query(
          'INSERT INTO conversation_members (conversation_id, user_id) VALUES ($1, $2), ($1, $3)',
          [id, me, userId],
          db
        );
        return id;
      });
      const row = await queryOne(`${CONVERSATION_LIST} AND c.id = $2`, [me, conversationId]);
      res.json({ conversation: serializeConversation(row) });
    })
  );

  router.get(
    '/conversations/:id/messages',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const conversationId = parse(idParam, req.params.id);
      const { limit, before } = parse(cursorQuery, req.query);
      await requireMember(conversationId, me);
      const params: unknown[] = [conversationId];
      let where = 'm.conversation_id = $1';
      const cursor = decodeCursor(before);
      if (cursor) {
        params.push(cursor.createdAt, cursor.id);
        where += ' AND (m.created_at, m.id) < ($2::timestamptz, $3)';
      }
      params.push(limit + 1);
      const rows = await query(
        `${MESSAGE_SELECT} WHERE ${where} ORDER BY m.created_at DESC, m.id DESC LIMIT $${params.length}`,
        params
      );
      // Read receipts only make sense in one-to-one chats.
      const other = await queryOne<{ last_read_at: Date }>(
        `SELECT cm.last_read_at FROM conversation_members cm JOIN conversations c ON c.id = cm.conversation_id
          WHERE cm.conversation_id = $1 AND cm.user_id <> $2 AND c.kind = 'direct' LIMIT 1`,
        [conversationId, me]
      );
      const page = rows.slice(0, limit);
      const last = page[page.length - 1];
      res.json({
        messages: page.reverse().map((r) => serializeMessage(r, other?.last_read_at)),
        nextCursor: rows.length > limit && last ? encodeCursor(last.created_at, last.id) : null,
      });
    })
  );

  router.post(
    '/conversations/:id/messages',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const conversationId = parse(idParam, req.params.id);
      const input = parse(sendSchema, req.body);
      await requireMember(conversationId, me);
      if (input.replyToId) {
        const ref = await queryOne('SELECT 1 FROM messages WHERE id = $1 AND conversation_id = $2', [
          input.replyToId,
          conversationId,
        ]);
        if (!ref) throw badRequest('The message you replied to is not in this conversation.');
      }
      const id = newId('msg');
      await withTransaction(async (db) => {
        await query(
          `INSERT INTO messages (id, conversation_id, sender_id, text, reply_to_id, attachment)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, conversationId, me, input.text.trim(), input.replyToId ?? null, input.attachment ?? null],
          db
        );
        await query('UPDATE conversations SET updated_at = now() WHERE id = $1', [conversationId], db);
        await query(
          'UPDATE conversation_members SET last_read_at = now() WHERE conversation_id = $1 AND user_id = $2',
          [conversationId, me],
          db
        );
      });
      const message = { ...(await loadMessage(id))!, clientId: input.clientId };
      await publish({ to: await memberIds(conversationId), type: 'message', data: message });
      res.status(201).json({ message });
    })
  );

  router.post(
    '/conversations/:id/read',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const conversationId = parse(idParam, req.params.id);
      await requireMember(conversationId, me);
      await query(
        'UPDATE conversation_members SET last_read_at = now() WHERE conversation_id = $1 AND user_id = $2',
        [conversationId, me]
      );
      await publish(
        { to: await memberIds(conversationId), type: 'read', data: { conversationId, userId: me, at: new Date().toISOString() } });
      res.json({ ok: true });
    })
  );

  router.put(
    '/conversations/:id/pin',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const conversationId = parse(idParam, req.params.id);
      const { pinned } = parse(z.object({ pinned: z.boolean() }), req.body);
      await requireMember(conversationId, me);
      await query('UPDATE conversation_members SET is_pinned = $3 WHERE conversation_id = $1 AND user_id = $2', [
        conversationId,
        me,
        pinned,
      ]);
      res.json({ pinned });
    })
  );

  async function ownMessage(id: string, me: string) {
    const row = await queryOne<{ sender_id: string; conversation_id: string; deleted_at: Date | null }>(
      'SELECT sender_id, conversation_id, deleted_at FROM messages WHERE id = $1',
      [id]
    );
    if (!row) throw notFound('That message was removed.');
    await requireMember(row.conversation_id, me);
    return row;
  }

  router.patch(
    '/messages/:id',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const id = parse(idParam, req.params.id);
      const { text } = parse(z.object({ text: z.string().trim().min(1, 'Write a message first.').max(4000) }), req.body);
      const row = await ownMessage(id, me);
      if (row.sender_id !== me) throw forbidden('You can only edit your own messages.');
      if (row.deleted_at) throw badRequest('That message was deleted.');
      await query('UPDATE messages SET text = $2, edited_at = now() WHERE id = $1', [id, text]);
      const message = await loadMessage(id);
      await publish({ to: await memberIds(row.conversation_id), type: 'message:update', data: message });
      res.json({ message });
    })
  );

  router.delete(
    '/messages/:id',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const id = parse(idParam, req.params.id);
      const row = await ownMessage(id, me);
      if (row.sender_id !== me) throw forbidden('You can only delete your own messages.');
      await query(`UPDATE messages SET deleted_at = now(), text = '', attachment = NULL WHERE id = $1`, [id]);
      await query('DELETE FROM message_reactions WHERE message_id = $1', [id]);
      const message = await loadMessage(id);
      await publish({ to: await memberIds(row.conversation_id), type: 'message:update', data: message });
      res.json({ message });
    })
  );

  router.post(
    '/messages/:id/reactions',
    asyncHandler(async (req, res) => {
      const me = currentUserId(req);
      const id = parse(idParam, req.params.id);
      const { emoji } = parse(z.object({ emoji: z.string().trim().min(1).max(40) }), req.body);
      const row = await ownMessage(id, me);
      if (row.deleted_at) throw badRequest('That message was deleted.');
      const removed = await query(
        'DELETE FROM message_reactions WHERE message_id = $1 AND user_id = $2 AND emoji = $3 RETURNING 1',
        [id, me, emoji]
      );
      if (removed.length === 0) {
        await query('INSERT INTO message_reactions (message_id, user_id, emoji) VALUES ($1, $2, $3)', [id, me, emoji]);
      }
      const message = await loadMessage(id);
      await publish({ to: await memberIds(row.conversation_id), type: 'message:update', data: message });
      res.json({ message });
    })
  );

  return router;
}
