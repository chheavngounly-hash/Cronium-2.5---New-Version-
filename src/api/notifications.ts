import { api } from './client';
import type { InAppNotificationPayload } from '../services/notifications';

export interface ApiNotification {
  id: string;
  kind: 'follow' | 'reaction' | 'comment' | 'reply' | 'rsvp';
  title: string;
  body: string;
  data: { postId?: string; eventId?: string; userId?: string };
  actor: { id: string; name: string; avatar: string } | null;
  createdAt: string;
  isRead: boolean;
}

export function isServerNotification(id: string): boolean {
  return /^ntf_[0-9a-f]{32}$/.test(id);
}

export async function fetchNotifications(): Promise<{ notifications: ApiNotification[]; unreadCount: number }> {
  return api('/notifications?limit=50');
}

/** Marks the given notifications as read, or all of them when no ids are given. */
export async function markNotificationsRead(ids?: string[]): Promise<void> {
  await api('/notifications/read', { body: ids ? { ids } : {} });
}

/** Shapes a server notification the way the app's notification list and toasts expect. */
export function toInAppNotification(n: ApiNotification): InAppNotificationPayload {
  const base = { id: n.id, title: n.title, body: n.body, avatar: n.actor?.avatar };
  switch (n.kind) {
    case 'comment':
    case 'reply':
    case 'reaction':
      return { ...base, type: 'comment', postId: n.data.postId, targetTab: 'feed', targetAction: 'post-comments' };
    case 'rsvp':
      return { ...base, type: 'event', eventId: n.data.eventId, targetTab: 'servers', targetAction: 'events' };
    default:
      return { ...base, type: 'system', targetTab: 'profile' };
  }
}
