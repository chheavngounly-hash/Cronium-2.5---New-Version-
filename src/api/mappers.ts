import type { Post, PostComment } from '../types/social';
import type { DirectChat, Message } from '../types';
import { clockTime, relativeTime } from './client';
import type { ApiComment, ApiConversation, ApiMessage, ApiPost } from './types';

export function toPost(p: ApiPost): Post {
  return { ...p, timestamp: relativeTime(p.createdAt) };
}

export function toComments(list: ApiComment[]): PostComment[] {
  return list.map((c) => ({
    ...c,
    timestamp: relativeTime(c.createdAt),
    replies: c.replies.map((r) => ({ ...r, timestamp: relativeTime(r.createdAt) })),
  }));
}

export function toDirectChat(c: ApiConversation): DirectChat & { conversationId: string } {
  return {
    id: c.id,
    conversationId: c.id,
    user: c.user,
    lastMessage: c.lastMessage,
    lastMessageTime: c.lastMessageAt ? relativeTime(c.lastMessageAt) : '',
    unreadCount: c.unreadCount,
    isPinned: c.isPinned,
  };
}

export function toMessage(m: ApiMessage): Message {
  return { ...m, timestamp: clockTime(m.createdAt) };
}
