import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { MessageSquare, Send, Shield, UserRound } from "lucide-react";
import { chatService } from "../services/chat.service";
import type { ChatContact, ChatMessage } from "../types";
import { useAuth } from "../hooks/useAuth";

type Props = {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
};

const formatTime = (value?: string) =>
  value
    ? new Date(value).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      })
    : "";

export const SupportChatPanel = ({
  title,
  description,
  emptyTitle,
  emptyDescription
}: Props) => {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isThreadLoading, setIsThreadLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const selectedContactIdRef = useRef("");

  const selectedContact = useMemo(
    () => contacts.find((contact) => contact.user.id === selectedContactId)?.user || null,
    [contacts, selectedContactId]
  );

  const loadContacts = useCallback(async () => {
    const data = await chatService.contacts();

    setContacts(data);

    if (!data.length) {
      setSelectedContactId("");
      setMessages([]);
      return;
    }

    setSelectedContactId((currentSelected) => {
      const preservedSelected = currentSelected || selectedContactIdRef.current;

      if (preservedSelected && data.some((item) => item.user.id === preservedSelected)) {
        return preservedSelected;
      }

      return data[0].user.id;
    });
  }, []);

  const loadThread = useCallback(async (contactId: string) => {
    const data = await chatService.thread(contactId);
    setMessages(data.messages);
  }, []);

  useEffect(() => {
    selectedContactIdRef.current = selectedContactId;
  }, [selectedContactId]);

  useEffect(() => {
    let isCancelled = false;

    const bootstrap = async () => {
      try {
        await loadContacts();
      } catch (error) {
        if (!isCancelled) {
          const errorMessage = axios.isAxiosError(error)
            ? error.response?.data?.message || "Не удалось загрузить чат"
            : "Не удалось загрузить чат";
          toast.error(errorMessage);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void bootstrap();

    const intervalId = window.setInterval(() => {
      void loadContacts().catch((error) => {
        if (!isCancelled) {
          const errorMessage = axios.isAxiosError(error)
            ? error.response?.data?.message || "Не удалось обновить список чатов"
            : "Не удалось обновить список чатов";
          toast.error(errorMessage);
        }
      });
    }, 7000);

    return () => {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
  }, [loadContacts]);

  useEffect(() => {
    if (!selectedContactId) {
      setMessages([]);
      return;
    }

    let isCancelled = false;

    const syncThread = async (showLoader: boolean) => {
      if (showLoader) {
        setIsThreadLoading(true);
      }

      try {
        if (!isCancelled) {
          await loadThread(selectedContactId);
        }
      } catch (error) {
        if (!isCancelled) {
          const errorMessage = axios.isAxiosError(error)
            ? error.response?.data?.message || "Не удалось загрузить сообщения"
            : "Не удалось загрузить сообщения";
          toast.error(errorMessage);
        }
      } finally {
        if (!isCancelled && showLoader) {
          setIsThreadLoading(false);
        }
      }
    };

    void syncThread(true);

    const intervalId = window.setInterval(() => {
      void syncThread(false);
    }, 4000);

    return () => {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
  }, [loadThread, selectedContactId]);

  const sendMessage = async () => {
    if (!selectedContactId) {
      return;
    }

    const trimmed = message.trim();

    if (!trimmed) {
      toast.error("Напиши сообщение перед отправкой");
      return;
    }

    setIsSending(true);

    try {
      const created = await chatService.send(selectedContactId, trimmed);
      setMessages((current) => [...current, created]);
      setMessage("");
      await loadContacts();
    } catch (error) {
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || "Не удалось отправить сообщение"
        : "Не удалось отправить сообщение";
      toast.error(errorMessage);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="panel p-6">
        <div className="text-sm text-slate-500 dark:text-slate-300">Загружаем чат...</div>
      </div>
    );
  }

  if (!contacts.length) {
    return (
      <div className="panel p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-sand p-3 text-accent dark:bg-white/10">
            <MessageSquare size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-ink dark:text-white">{emptyTitle}</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{emptyDescription}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="panel overflow-hidden">
      <div className="border-b border-pine/10 px-6 py-5 dark:border-white/10">
        <h3 className="text-2xl font-bold text-ink dark:text-white">{title}</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{description}</p>
      </div>

      <div className="grid min-h-[560px] lg:grid-cols-[320px_1fr]">
        <div className="border-b border-pine/10 bg-white/40 dark:border-white/10 dark:bg-white/5 lg:border-b-0 lg:border-r">
          <div className="soft-scrollbar max-h-[560px] overflow-y-auto p-4">
            <div className="space-y-3">
              {contacts.map((contact) => {
                const isActive = contact.user.id === selectedContactId;

                return (
                  <button
                    key={contact.user.id}
                    type="button"
                    onClick={() => setSelectedContactId(contact.user.id)}
                    className={`w-full rounded-3xl border p-4 text-left transition ${
                      isActive
                        ? "border-accent bg-sand shadow-sm dark:border-orange-400 dark:bg-white/10"
                        : "border-pine/10 bg-white/70 hover:border-pine/20 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-pine/10 text-pine dark:bg-white/10 dark:text-white">
                            {contact.user.role === "ADMIN" ? (
                              <Shield size={18} />
                            ) : (
                              <UserRound size={18} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-ink dark:text-white">
                              {contact.user.fullName}
                            </div>
                            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {contact.user.email}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                          {contact.latestMessage?.content || "Чат пока пуст"}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        {contact.latestMessage?.createdAt && (
                          <div className="text-[11px] text-slate-400">
                            {formatTime(contact.latestMessage.createdAt)}
                          </div>
                        )}
                        {contact.unreadCount > 0 && (
                          <div className="mt-2 inline-flex min-w-6 items-center justify-center rounded-full bg-accent px-2 py-1 text-[11px] font-semibold text-white">
                            {contact.unreadCount}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex min-h-[560px] flex-col">
          <div className="border-b border-pine/10 px-6 py-4 dark:border-white/10">
            <div className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              {user?.role === "ADMIN" ? "Поддержка платформы" : "Связь с администрацией"}
            </div>
            <div className="mt-2 text-lg font-semibold text-ink dark:text-white">
              {selectedContact?.fullName}
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              {selectedContact?.email}
            </div>
          </div>

          <div className="soft-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-5">
            {isThreadLoading ? (
              <div className="rounded-3xl border border-dashed border-pine/10 p-6 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
                Загружаем сообщения...
              </div>
            ) : messages.length ? (
              messages.map((item) => {
                const isOwnMessage = item.sender.id === user?.id;

                return (
                  <div
                    key={item.id}
                    className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm shadow-sm ${
                        isOwnMessage
                          ? "bg-pine text-white dark:bg-accent"
                          : "border border-pine/10 bg-white text-ink dark:border-white/10 dark:bg-white/5 dark:text-white"
                      }`}
                    >
                      <div className="leading-6">{item.content}</div>
                      <div
                        className={`mt-2 text-[11px] ${
                          isOwnMessage ? "text-white/70" : "text-slate-400"
                        }`}
                      >
                        {formatTime(item.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-3xl border border-dashed border-pine/10 p-6 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
                Диалог пока пуст. Напиши первое сообщение, и чат появится в истории.
              </div>
            )}
          </div>

          <div className="border-t border-pine/10 px-6 py-5 dark:border-white/10">
            <div className="flex flex-col gap-3 sm:flex-row">
              <textarea
                className="input min-h-[88px] resize-none"
                placeholder="Напиши сообщение..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();

                    if (!isSending) {
                      void sendMessage();
                    }
                  }
                }}
              />
              <button
                type="button"
                className="button-primary gap-2 sm:self-end"
                disabled={isSending}
                onClick={() => void sendMessage()}
              >
                <Send size={16} />
                {isSending ? "Отправляем..." : "Отправить"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
