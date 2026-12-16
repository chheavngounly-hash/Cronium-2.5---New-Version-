import { api } from './client';
import type { ApiUser } from './types';
import type { Community } from '../types';

export interface NestMembership {
  key: string;
  data: Partial<Community>;
  joinedAt: string;
}

/** Strips heavy or per-session fields before a nest is saved with the account. */
export function nestSnapshot(c: Community): Record<string, unknown> {
  const { members: _members, matchScore: _score, matchJustification: _why, matchedSignals: _signals, ...rest } = c;
  // Pictures that only exist in this browser (blob links) or are very large are not saved with the nest.
  const keepImage = (url?: string) =>
    url && !url.startsWith('blob:') && !(url.startsWith('data:') && url.length > 150_000) ? url : undefined;
  return { ...rest, avatar: keepImage(rest.avatar) ?? '', banner: keepImage(rest.banner), joined: true, isJoined: true };
}

export async function fetchNestMemberships(): Promise<{ initialized: boolean; nests: NestMembership[] }> {
  return api('/nests/memberships');
}

/** Saves the nests a new account starts with. The server ignores it after the first time. */
export async function bootstrapNests(nests: Community[]): Promise<{ initialized: boolean; nests: NestMembership[] }> {
  return api('/nests/bootstrap', {
    body: { nests: nests.slice(0, 50).map((c) => ({ key: c.id, data: nestSnapshot(c) })) },
  });
}

export async function joinNest(c: Community): Promise<void> {
  await api(`/nests/${encodeURIComponent(c.id)}/membership`, { method: 'PUT', body: { data: nestSnapshot(c) } });
}

export async function leaveNest(id: string): Promise<void> {
  await api(`/nests/${encodeURIComponent(id)}/membership`, { method: 'DELETE' });
}

export async function fetchNestMembers(id: string): Promise<{ members: ApiUser[]; count: number }> {
  return api(`/nests/${encodeURIComponent(id)}/members`);
}

/** Opens a channel's shared conversation and returns its id. */
export async function openChannel(nestId: string, channelId: string): Promise<string> {
  const { conversationId } = await api<{ conversationId: string }>(
    `/nests/${encodeURIComponent(nestId)}/channels/${encodeURIComponent(channelId)}/open`,
    { method: 'POST' }
  );
  return conversationId;
}

/** Nest and channel ids must be plain so they can be used as server keys. */
export function isStorableNestId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,128}$/.test(id);
}
