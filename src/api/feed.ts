/** Feed calls: posts, reactions, saves, shares and comments. */
import type { Post, PostComment, PostReactionType } from '../types/social';
import { api } from './client';
import { toComments, toPost } from './mappers';
import type { ApiComment, ApiPost } from './types';
import { toStorableImage, toStorableVideo } from './media';

/** Fired on window after the signed-in person's new post is saved (detail: the Post). */
export const POST_CREATED_EVENT = 'cronium:post-created';
/** Fired on window after one of the person's posts is deleted (detail: post id). */
export const POST_DELETED_EVENT = 'cronium:post-deleted';

const SERVER_POST = /^post_[0-9a-f]{32}$/;
const SERVER_COMMENT = /^cmt_[0-9a-f]{32}$/;

/** True for posts stored on the server (as opposed to built-in sample posts). */
export const isServerPost = (id: string) => SERVER_POST.test(id);
export const isServerComment = (id: string) => SERVER_COMMENT.test(id);

export interface FeedPage {
  posts: (Post & { isSaved: boolean })[];
  nextCursor: string | null;
}

export async function fetchFeed(before?: string | null, limit = 20): Promise<FeedPage> {
  const qs = new URLSearchParams({ limit: String(limit) });
  if (before) qs.set('before', before);
  const res = await api<{ posts: ApiPost[]; nextCursor: string | null }>(`/posts?${qs}`);
  return {
    posts: res.posts.map((p) => ({ ...toPost({ ...p, comments: toComments(p.comments as unknown as ApiComment[]) as any }), isSaved: p.isSaved })),
    nextCursor: res.nextCursor,
  };
}

/** Posts written by one person, newest first. */
export async function fetchPostsByAuthor(authorId: string, limit = 50): Promise<Post[]> {
  const qs = new URLSearchParams({ limit: String(limit), author: authorId });
  const res = await api<{ posts: ApiPost[] }>(`/posts?${qs}`);
  return res.posts.map((p) => toPost({ ...p, comments: toComments(p.comments as unknown as ApiComment[]) as any }));
}

/** Saves a post written in the composer and returns it as stored. */
export async function createPost(draft: Post): Promise<Post> {
  let mediaUrl = draft.mediaUrl;
  if (mediaUrl) mediaUrl = draft.mediaType === 'video' ? toStorableVideo(mediaUrl) : await toStorableImage(mediaUrl);
  const extra: Record<string, unknown> = {};
  for (const key of ['videoDuration', 'repostOf', 'mediaThumbnail'] as const) {
    if (draft[key] !== undefined && draft[key] !== null && draft[key] !== '') extra[key] = draft[key];
  }
  if (typeof extra.mediaThumbnail === 'string' && !/^https:\/\/|^\/(assets|src)\//.test(extra.mediaThumbnail)) {
    delete extra.mediaThumbnail;
  }
  const { post } = await api<{ post: ApiPost }>('/posts', {
    body: {
      content: draft.content,
      tags: draft.tags,
      communityName: draft.communityName || '',
      communityColor: draft.communityColor || '',
      mediaType: mediaUrl ? draft.mediaType ?? 'image' : undefined,
      mediaUrl: mediaUrl || undefined,
      extra: Object.keys(extra).length ? extra : undefined,
    },
  });
  const saved = toPost(post);
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(POST_CREATED_EVENT, { detail: saved }));
  return saved;
}

export async function setPostReaction(postId: string, reaction: PostReactionType | null): Promise<Post> {
  const { post } = await api<{ post: ApiPost }>(`/posts/${postId}/reaction`, {
    method: reaction ? 'PUT' : 'DELETE',
    body: reaction ? { reaction } : undefined,
  });
  return toPost(post);
}

export const setPostSaved = (postId: string, saved: boolean) =>
  api(`/posts/${postId}/save`, { method: saved ? 'PUT' : 'DELETE' });

export const recordShare = (postId: string) => api<{ sharesCount: number }>(`/posts/${postId}/share`, { method: 'POST' });

export async function deletePost(postId: string): Promise<void> {
  await api(`/posts/${postId}`, { method: 'DELETE' });
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(POST_DELETED_EVENT, { detail: postId }));
}

export async function fetchComments(postId: string): Promise<PostComment[]> {
  const { comments } = await api<{ comments: ApiComment[] }>(`/posts/${postId}/comments`);
  return toComments(comments);
}

export async function addComment(postId: string, text: string, parentId?: string, replyToName?: string): Promise<PostComment[]> {
  const { comments } = await api<{ comments: ApiComment[] }>(`/posts/${postId}/comments`, {
    body: { text, parentId, replyToName },
  });
  return toComments(comments);
}

export async function removeComment(commentId: string): Promise<PostComment[]> {
  const { comments } = await api<{ comments: ApiComment[] }>(`/comments/${commentId}`, { method: 'DELETE' });
  return toComments(comments);
}

export async function toggleCommentReaction(commentId: string, emoji: string): Promise<PostComment[]> {
  const { comments } = await api<{ comments: ApiComment[] }>(`/comments/${commentId}/reactions`, { body: { emoji } });
  return toComments(comments);
}
