"use client";

import { MessageSquare, Send, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { ApiError, chatApi } from "@/lib/api";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

export function FloatingChatbot() {
  const { toast } = useToast();
  const reduce = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || conversationId) return;

    chatApi
      .listConversations({ limit: 1 })
      .then(async (res) => {
        const conv = res.data?.[0];
        if (!conv) return;
        setConversationId(conv.id);
        const msgRes = await chatApi.listMessages(conv.id, { limit: 50 });
        setMessages(Array.isArray(msgRes.data) ? msgRes.data : []);
      })
      .catch(() => {});
  }, [open, conversationId]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setSending(true);

    try {
      let convId = conversationId;
      if (!convId) {
        const created = await chatApi.createConversation({
          title: "Souma Assistant",
        });
        convId = created.data.id;
        setConversationId(convId);
      }
      const res = await chatApi.sendMessage(convId, { content: text });
      setMessages((prev) => [...prev, res.data]);
      setInput("");
    } catch (err) {
      toast.error(
        "Chat error",
        err instanceof ApiError ? err.message : "Sign in to use Souma AI Chat.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: reduce ? 0.1 : 0.2 }}
            role="dialog"
            aria-label="Souma AI Assistant"
            className="flex h-[460px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center justify-between border-border border-b bg-primary/5 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
                  <Sparkles aria-hidden="true" className="size-3.5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    Souma AI Assistant
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Product discovery &amp; marketplace questions
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div
              ref={scrollRef}
              className="flex-1 space-y-2.5 overflow-y-auto p-4"
            >
              {messages.length === 0 ? (
                <p className="rounded-xl bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">
                  Ask Souma AI to find products, compare catalog items, or
                  answer marketplace questions.
                </p>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-5",
                      m.role === "USER"
                        ? "ml-auto bg-primary text-primary-foreground"
                        : "bg-muted text-foreground",
                    )}
                  >
                    {m.content}
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-border border-t p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                className="h-9 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Send message"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Send aria-hidden="true" className="size-3.5" />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close AI Assistant" : "Open AI Assistant"}
        title="Souma AI Assistant"
        className="inline-flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {open ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <MessageSquare aria-hidden="true" className="size-5" />
        )}
      </button>
    </div>
  );
}
