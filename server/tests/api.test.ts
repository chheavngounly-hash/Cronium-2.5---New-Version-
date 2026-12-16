import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApiRouter } from '../api';
import { pool } from '../db';
import { runMigrations } from '../migrate';
import { closeRealtime } from '../realtime';

/**
 * End-to-end API tests against a real PostgreSQL database.
 * Set DATABASE_URL to a disposable database; every table is emptied first.
 */
const app = express();
app.use('/api', createApiRouter());

async function signup(name: string, email: string) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/signup').send({ name, email, password: 'correct horse 1' });
  expect(res.status).toBe(201);
  return { agent, user: res.body.user };
}

beforeAll(async () => {
  // Safety: these tests empty every table, so refuse to run against a database
  // whose name doesn't say it is for tests.
  const { rows } = await pool.query<{ db: string }>('SELECT current_database() AS db');
  if (!/test/i.test(rows[0].db)) {
    throw new Error(`Refusing to run tests against "${rows[0].db}". Use a database with "test" in its name.`);
  }
  await runMigrations(() => undefined);
  await pool.query(
    'TRUNCATE users, sessions, follows, posts, post_reactions, saved_posts, comments, comment_reactions, conversations, conversation_members, messages, message_reactions CASCADE'
  );
});

afterAll(async () => {
  await closeRealtime();
  await pool.end();
});

describe('auth', () => {
  it('signs up, reads the session, logs out and logs back in', async () => {
    const { agent, user } = await signup('Ada Lovelace', 'ada@example.com');
    expect(user).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com', username: 'ada' });
    expect(user.avatar).toMatch(/^data:image\/svg\+xml/);

    expect((await agent.get('/api/auth/me')).body.user.id).toBe(user.id);
    await agent.post('/api/auth/logout').expect(200);
    expect((await agent.get('/api/auth/me')).body.user).toBeNull();

    const bad = await agent.post('/api/auth/login').send({ email: 'ada@example.com', password: 'wrong password' });
    expect(bad.status).toBe(401);
    const good = await agent.post('/api/auth/login').send({ email: 'ADA@example.com', password: 'correct horse 1' });
    expect(good.status).toBe(200);
    expect((await agent.get('/api/auth/me')).body.user.id).toBe(user.id);
  });

  it('rejects duplicate emails, weak passwords and bad input with clear messages', async () => {
    const dup = await request(app).post('/api/auth/signup').send({ name: 'X', email: 'ada@example.com', password: 'longenough' });
    expect(dup.status).toBe(409);
    const weak = await request(app).post('/api/auth/signup').send({ name: 'X', email: 'x@example.com', password: 'short' });
    expect(weak.status).toBe(400);
    expect(weak.body.error).toMatch(/at least 8/);
    const badJson = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(badJson.status).toBe(400);
  });

  it('blocks writes from other sites and unauthenticated writes', async () => {
    const crossSite = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://evil.example')
      .send({ email: 'ada@example.com', password: 'correct horse 1' });
    expect(crossSite.status).toBe(403);
    expect((await request(app).post('/api/posts').send({ content: 'hi' })).status).toBe(401);
  });
});

describe('profiles and follows', () => {
  it('updates a profile and follows another person', async () => {
    const a = await signup('Grace Hopper', 'grace@example.com');
    const b = await signup('Alan Turing', 'alan@example.com');

    const upd = await a.agent.patch('/api/me').send({ headline: 'Compiler pioneer', skills: ['COBOL'], username: 'grace' });
    expect(upd.status).toBe(200);
    expect(upd.body.user).toMatchObject({ headline: 'Compiler pioneer', skills: ['COBOL'], username: 'grace' });
    expect((await b.agent.patch('/api/me').send({ username: 'grace' })).status).toBe(409);
    expect((await a.agent.patch('/api/me').send({ avatar: 'data:image/svg+xml;base64,PHN2Zz4=' })).status).toBe(400);

    await a.agent.put(`/api/follows/${b.user.id}`).expect(200);
    await a.agent.put(`/api/follows/${b.user.id}`).expect(200); // idempotent
    expect((await a.agent.get('/api/follows')).body.ids).toEqual([b.user.id]);
    const profile = await a.agent.get(`/api/users/${b.user.id}`);
    expect(profile.body.user).toMatchObject({ isFollowing: true, stats: { followersCount: 1 } });
    expect(profile.body.user.email).toBeUndefined();
    expect((await a.agent.put(`/api/follows/${a.user.id}`)).status).toBe(400);
    expect((await a.agent.put('/api/follows/user_missing')).status).toBe(404);

    const found = await a.agent.get('/api/users?q=turi');
    expect(found.body.users.map((u: any) => u.id)).toContain(b.user.id);

    await a.agent.delete(`/api/follows/${b.user.id}`).expect(200);
    expect((await a.agent.get('/api/follows')).body.ids).toEqual([]);
  });
});

describe('feed', () => {
  it('creates, paginates, reacts, comments, saves and deletes posts', async () => {
    const a = await signup('Katherine Johnson', 'kj@example.com');
    const b = await signup('Dorothy Vaughan', 'dv@example.com');

    expect((await a.agent.post('/api/posts').send({ content: '' })).status).toBe(400);
    const ids: string[] = [];
    for (let i = 0; i < 5; i++) {
      const res = await a.agent.post('/api/posts').send({ content: `Post ${i}`, tags: ['#space', 'math'] });
      expect(res.status).toBe(201);
      ids.push(res.body.post.id);
    }
    const page1 = await b.agent.get('/api/posts?limit=3&author=' + a.user.id);
    expect(page1.body.posts.map((p: any) => p.content)).toEqual(['Post 4', 'Post 3', 'Post 2']);
    const page2 = await b.agent.get(`/api/posts?limit=3&author=${a.user.id}&before=${page1.body.nextCursor}`);
    expect(page2.body.posts.map((p: any) => p.content)).toEqual(['Post 1', 'Post 0']);
    expect(page2.body.nextCursor).toBeNull();
    expect((await b.agent.get('/api/posts?tag=%23Space')).body.posts.length).toBeGreaterThanOrEqual(5);

    const post = ids[4];
    const r1 = await b.agent.put(`/api/posts/${post}/reaction`).send({ reaction: 'insightful' });
    expect(r1.body.post).toMatchObject({ reactions: { insightful: 1 }, userReaction: 'insightful', likesCount: 1 });
    const r2 = await b.agent.put(`/api/posts/${post}/reaction`).send({ reaction: 'love' });
    expect(r2.body.post.reactions).toEqual({ love: 1 });
    const r3 = await b.agent.delete(`/api/posts/${post}/reaction`);
    expect(r3.body.post).toMatchObject({ reactions: {}, userReaction: null });

    const c1 = await b.agent.post(`/api/posts/${post}/comments`).send({ text: 'Great work' });
    expect(c1.status).toBe(201);
    const commentId = c1.body.comments[0].id;
    const reply = await a.agent
      .post(`/api/posts/${post}/comments`)
      .send({ text: 'Thanks!', parentId: commentId, replyToName: 'Dorothy Vaughan' });
    expect(reply.body.comments[0].replies[0]).toMatchObject({ text: 'Thanks!', commentId });
    const liked = await a.agent.post(`/api/comments/${commentId}/reactions`).send({ emoji: '👍' });
    expect(liked.body.comments[0]).toMatchObject({ likes: 1, userReactions: ['👍'] });
    expect((await b.agent.get(`/api/posts/${post}`)).body.post.totalCommentsCount).toBe(2);

    // Feed cards carry the newest comments (with replies) so they render without another request.
    for (let i = 0; i < 4; i++) await b.agent.post(`/api/posts/${post}/comments`).send({ text: `Note ${i}` });
    const listed = (await b.agent.get('/api/posts?limit=50')).body.posts.find((p: any) => p.id === post);
    expect(listed.comments.map((c: any) => c.text)).toEqual(['Note 3', 'Note 2', 'Note 1']);
    const full = await b.agent.get(`/api/posts/${post}/comments`);
    expect(full.body.comments.map((c: any) => c.text)).toEqual(['Note 3', 'Note 2', 'Note 1', 'Note 0', 'Great work']);
    expect(full.body.comments[4].replies[0].text).toBe('Thanks!');

    await b.agent.put(`/api/posts/${post}/save`).expect(200);
    expect((await b.agent.get('/api/posts?scope=saved')).body.posts.map((p: any) => p.id)).toEqual([post]);

    expect((await b.agent.delete(`/api/posts/${post}`)).status).toBe(403);
    await a.agent.delete(`/api/posts/${post}`).expect(200);
    expect((await b.agent.get(`/api/posts/${post}`)).status).toBe(404);
  });
});

describe('direct messages', () => {
  it('opens one conversation per pair, sends, edits, reacts, deletes and tracks unread', async () => {
    const a = await signup('Margaret Hamilton', 'mh@example.com');
    const b = await signup('Radia Perlman', 'rp@example.com');

    const open1 = await a.agent.post('/api/conversations/direct').send({ userId: b.user.id });
    const open2 = await b.agent.post('/api/conversations/direct').send({ userId: a.user.id });
    expect(open1.body.conversation.id).toBe(open2.body.conversation.id);
    const convId = open1.body.conversation.id;

    expect((await a.agent.post(`/api/conversations/${convId}/messages`).send({ text: '   ' })).status).toBe(400);
    const sent = await a.agent.post(`/api/conversations/${convId}/messages`).send({ text: 'Hello Radia', clientId: 'tmp1' });
    expect(sent.status).toBe(201);
    expect(sent.body.message).toMatchObject({ text: 'Hello Radia', senderId: a.user.id, clientId: 'tmp1' });

    const list = await b.agent.get('/api/conversations');
    expect(list.body.conversations[0]).toMatchObject({ lastMessage: 'Hello Radia', unreadCount: 1, user: { id: a.user.id } });
    await b.agent.post(`/api/conversations/${convId}/read`).expect(200);
    expect((await b.agent.get('/api/conversations')).body.conversations[0].unreadCount).toBe(0);
    const forA = await a.agent.get(`/api/conversations/${convId}/messages`);
    expect(forA.body.messages[0].status).toBe('read');

    const msgId = sent.body.message.id;
    const reply = await b.agent.post(`/api/conversations/${convId}/messages`).send({ text: 'Hi!', replyToId: msgId });
    expect(reply.body.message.reference).toMatchObject({ id: msgId, senderName: 'Margaret Hamilton' });
    expect((await b.agent.patch(`/api/messages/${msgId}`).send({ text: 'hacked' })).status).toBe(403);
    expect((await a.agent.patch(`/api/messages/${msgId}`).send({ text: 'Hello again' })).body.message).toMatchObject({
      text: 'Hello again',
      isEdited: true,
    });
    const reacted = await b.agent.post(`/api/messages/${msgId}/reactions`).send({ emoji: '❤️' });
    expect(reacted.body.message.reactions).toEqual([{ emoji: '❤️', count: 1, users: [b.user.id] }]);
    const del = await a.agent.delete(`/api/messages/${msgId}`);
    expect(del.body.message).toMatchObject({ isDeleted: true, text: '', reactions: [] });

    const found = await a.agent.get('/api/users').query({ q: 'radia' });
    expect(found.body.users.map((u: { id: string }) => u.id)).toContain(b.user.id);
    expect((await a.agent.get('/api/users').query({ q: '%' })).body.users).toEqual([]);

    const outsider = await signup('Eve Outsider', 'eve@example.com');
    expect((await outsider.agent.get(`/api/conversations/${convId}/messages`)).status).toBe(404);
    expect((await outsider.agent.post(`/api/conversations/${convId}/messages`).send({ text: 'x' })).status).toBe(404);
  });
});

describe('profile settings and devices', () => {
  it('stores profile settings and keeps them across sign-ins', async () => {
    const { agent } = await signup('Katherine Johnson', 'katherine@example.com');
    const settings = { darkMode: true, avatarFrame: 'gold', socialLinks: [{ label: 'Site', url: 'https://example.com' }] };
    const upd = await agent.patch('/api/me').send({ settings });
    expect(upd.status).toBe(200);
    expect(upd.body.user.settings).toEqual(settings);

    await agent.post('/api/auth/logout').expect(200);
    await agent.post('/api/auth/login').send({ email: 'katherine@example.com', password: 'correct horse 1' }).expect(200);
    expect((await agent.get('/api/auth/me')).body.user.settings).toEqual(settings);

    const tooBig = await agent.patch('/api/me').send({ settings: 'not an object' });
    expect(tooBig.status).toBe(400);
  });

  it('lists signed-in devices and signs out the others', async () => {
    const phone = request.agent(app);
    await phone
      .post('/api/auth/signup')
      .set('User-Agent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile Safari/604.1')
      .send({ name: 'Mary Jackson', email: 'mary@example.com', password: 'correct horse 1' })
      .expect(201);
    const laptop = request.agent(app);
    await laptop
      .post('/api/auth/login')
      .set('User-Agent', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) Chrome/130.0 Safari/537.36')
      .send({ email: 'mary@example.com', password: 'correct horse 1' })
      .expect(200);

    const list = await laptop.get('/api/auth/sessions');
    expect(list.status).toBe(200);
    expect(list.body.sessions).toHaveLength(2);
    expect(list.body.sessions.filter((s: { isCurrent: boolean }) => s.isCurrent)).toHaveLength(1);

    await laptop.post('/api/auth/sessions/revoke-others').expect(200);
    expect((await phone.get('/api/auth/me')).body.user).toBeNull();
    expect((await laptop.get('/api/auth/me')).body.user.email).toBe('mary@example.com');
  });
});
