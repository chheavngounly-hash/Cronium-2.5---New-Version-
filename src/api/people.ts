import { api } from './client';
import type { ApiUser } from './types';

/** Searches people with a Cronium account by name, username or headline. */
export async function searchPeople(q: string, limit = 20): Promise<ApiUser[]> {
  const params = new URLSearchParams({ q, limit: String(limit) });
  const { users } = await api<{ users: ApiUser[] }>(`/users?${params.toString()}`);
  return users;
}
