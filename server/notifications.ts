import { query, queryOne } from './db';
import { newId } from './ids';
import { publish } from './realtime';
import { initialsAvatar } from './serializers';

export type NotificationKind = 'follow' | 'reaction' | 'comment' | 'reply' | 'rsvp';

export interface NotificationInput {
  userId: string;
  actorId: string;
  kind: NotificationKind;
  /** Builds the title from the actor's name, e.g. (name) => `${name} followed you`. */
  title: (actorName: string) => string;
  body?: string;
  data?: Record<string, unknown>;
  dedupeKey?: string;
}

export function serializeNotification(row: any) {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    data: row.data,
    actor: row.actor_id
      ? { id: row.actor_id, name: row.actor_name, avatar: row.actor_avatar || initialsAvatar(row.actor_name, row.actor_id) }
      : null,
    createdAt: new Date(row.created_at).toISOString(),
    isRead: !!row.read_at,
  };
}

export const NOTIFICATION_SELECT = `
  SELECT n.*, a.name AS actor_name, a.avatar_url AS actor_avatar
    FROM notifications n LEFT JOIN users a ON a.id = n.actor_id`;

/**
 * Records a notification and pushes it live. Never throws: a failed
 * notification must not undo the action that caused it.
 */
export async function notify(input: NotificationInput): Promise<void> {
  if (input.userId === input.actorId) return;
  try {
    const actor = await queryOne<{ name: string }>('SELECT name FROM users WHERE id = $1', [input.actorId]);
    if (!actor) return;
    const id = newId('ntf');
    const inserted = await queryOne(
      `INSERT INTO notifications (id, user_id, actor_id, kind, title, body, data, dedupe_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (dedupe_key) DO NOTHING RETURNING id`,
      [
        id,
        input.userId,
        input.actorId,
        input.kind,
        input.title(actor.name).slice(0, 200),
        (input.body ?? '').slice(0, 300),
        input.data ?? {},
        input.dedupeKey ?? null,
      ]
    );
    if (!inserted) return;
    const row = await queryOne(`${NOTIFICATION_SELECT} WHERE n.id = $1`, [id]);
    await publish({ to: [input.userId], type: 'notification', data: serializeNotification(row) });
  } catch (err) {
    console.error('[notifications] could not record notification', err);
  }
}

export function preview(text: string, max = 120): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/** Old notifications are cleared so the table stays small. */
export async function purgeOldNotifications(days = 90): Promise<void> {
  await query(`DELETE FROM notifications WHERE created_at < now() - ($1 || ' days')::interval`, [String(days)]);
}
