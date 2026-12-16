/** Direct message calls. */
import type { DirectChat, Message, MessageAttachment } from '../types';
import { api } from './client';
import { toDirectChat, toMessage } from './mappers';
import type { ApiConversation, ApiMessage } from './types';

export async function fetchConversations(): Promise<(DirectChat & { conversationId: string })[]> {
  const { conversations } = await api<{ conversations: ApiConversation[] }>('/conversations');
  return conversations.map(toDirectChat);
}

/** Finds or starts the one conversation with this person. */
export async function openDirectConversation(userId: string): Promise<string> {
  const { conversation } = await api<{ conversation: { id: string } }>('/conversations/direct', { body: { userId } });
  return conversation.id;
}

export async function fetchMessages(conversationId: string, before?: string | null) {
  const qs = new URLSearchParams({ limit: '50' });
  if (before) qs.set('before', before);
  const res = await api<{ messages: ApiMessage[]; nextCursor: string | null }>(
    `/conversations/${conversationId}/messages?${qs}`
  );
  return { messages: res.messages.map(toMessage), nextCursor: res.nextCursor };
}

export async function sendMessage(
  conversationId: string,
  input: { text: string; replyToId?: string; attachment?: MessageAttachment; clientId: string }
): Promise<Message & { clientId?: string }> {
  const { message } = await api<{ message: ApiMessage }>(`/conversations/${conversationId}/messages`, { body: input });
  return { ...toMessage(message), clientId: input.clientId };
}

export const markConversationRead = (conversationId: string) =>
  api(`/conversations/${conversationId}/read`, { method: 'POST' });

export async function editMessage(messageId: string, text: string): Promise<Message> {
  const { message } = await api<{ message: ApiMessage }>(`/messages/${messageId}`, { method: 'PATCH', body: { text } });
  return toMessage(message);
}

export async function deleteMessage(messageId: string): Promise<Message> {
  const { message } = await api<{ message: ApiMessage }>(`/messages/${messageId}`, { method: 'DELETE' });
  return toMessage(message);
}

export async function toggleMessageReaction(messageId: string, emoji: string): Promise<Message> {
  const { message } = await api<{ message: ApiMessage }>(`/messages/${messageId}/reactions`, { body: { emoji } });
  return toMessage(message);
}

export const isServerMessage = (id: string) => /^msg_[0-9a-f]{32}$/.test(id);
