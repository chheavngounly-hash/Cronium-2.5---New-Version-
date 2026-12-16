import { api } from './client';
import { toStorableImage } from './media';
import type { CommunityEvent } from '../types';

export type ServerEvent = CommunityEvent & { isMine?: boolean; createdAt?: string };

export function isServerEvent(id: string): boolean {
  return /^evt_[0-9a-f]{32}$/.test(id);
}

export async function fetchEvents(): Promise<{ events: ServerEvent[]; rsvps: string[] }> {
  return api('/community-events');
}

/** Saves a new event. Cover photos are compressed; pictures that can't be saved are left off. */
export async function createEvent(e: CommunityEvent): Promise<ServerEvent> {
  let coverImage = '';
  if (e.coverImage) {
    try {
      coverImage = await toStorableImage(e.coverImage);
    } catch {
      coverImage = '';
    }
  }
  const { id: _id, isRsvpd, attendeesCount: _n, title, description, dateStr, locationType, venueOrPlatform, communityId, ...extra } = e;
  const { event } = await api<{ event: ServerEvent }>('/community-events', {
    body: {
      title,
      description,
      dateStr,
      locationType,
      venueOrPlatform,
      coverImage,
      communityId: communityId && /^[A-Za-z0-9_-]{1,128}$/.test(communityId) ? communityId : undefined,
      rsvp: isRsvpd !== false,
      extra: withoutLocalPictures(extra),
    },
  });
  return event;
}

export async function setEventRsvp(id: string, going: boolean): Promise<{ isRsvpd: boolean; attendeesCount: number }> {
  return api(`/community-events/${encodeURIComponent(id)}/rsvp`, { method: going ? 'PUT' : 'DELETE' });
}

/** Drops pictures that only exist in this browser (the server fills in the host's own photo). */
function withoutLocalPictures(value: Record<string, unknown>): Record<string, unknown> {
  const isLocal = (v: unknown) => typeof v === 'string' && (v.startsWith('data:') || v.startsWith('blob:'));
  const clean = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === 'object') {
      return Object.fromEntries(Object.entries(v).filter(([, x]) => !isLocal(x)).map(([k, x]) => [k, clean(x)]));
    }
    return v;
  };
  return clean(value) as Record<string, unknown>;
}
