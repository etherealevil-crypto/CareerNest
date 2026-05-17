import { api } from "./api";
import type { ChatContact, ChatMessage, User } from "../types";

type ThreadResponse = {
  contact: User;
  messages: ChatMessage[];
};

export const chatService = {
  async contacts() {
    const { data } = await api.get<ChatContact[]>("/chat/contacts");
    return data;
  },

  async thread(contactId: string) {
    const { data } = await api.get<ThreadResponse>(`/chat/threads/${contactId}`);
    return data;
  },

  async send(contactId: string, content: string) {
    const { data } = await api.post<ChatMessage>(`/chat/threads/${contactId}`, {
      content
    });
    return data;
  }
};
