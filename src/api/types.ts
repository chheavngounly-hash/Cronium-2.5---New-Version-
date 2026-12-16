import type { Post, PostComment } from '../types/social';
import type { DirectChat, Message, User } from '../types';

export interface ApiUser extends User {
  username: string;
  headline: string;
  bio: string;
  coverUrl: string;
  company: string;
  location: string;
  skills: string[];
  isDemo: boolean;
  joinedDate: string;
  email?: string;
  /** The signed-in person's saved profile settings (only on their own profile). */
  settings?: Record<string, unknown>;
  isFollowing?: boolean;
  stats: { followersCount: number; followingCount: number; connectionsCount: number; postsCount: number };
}

/** Post as the server sends it: `createdAt` instead of a display `timestamp`. */
export type ApiPost = Post & { createdAt: string; isSaved: boolean };
export type ApiComment = Omit<PostComment, 'timestamp' | 'replies'> & {
  createdAt: string;
  replies: (Omit<NonNullable<PostComment['replies']>[number], 'timestamp'> & { createdAt: string })[];
};
export type ApiConversation = Omit<DirectChat, 'lastMessageTime'> & { lastMessageAt: string | null };
export type ApiMessage = Omit<Message, 'timestamp'> & { conversationId: string; createdAtIso: string; clientId?: string };

export interface ApiSession {
  id: string;
  name: string;
  type: 'phone' | 'desktop' | 'tablet';
  os: string;
  createdAt: string;
  isCurrent: boolean;
}
