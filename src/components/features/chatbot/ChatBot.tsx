"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Loader2,
  ArrowRight,
  ExternalLink,
  Mic,
  MicOff,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { localizeHref } from "@/i18n/routing";
import { speechRecognitionLang } from "@/i18n/speech-lang";
import { sanitizeChatAction } from "@/lib/security";
import {
  CHAT_MESSAGE_MAX_LENGTH,
  chatMessageSchema,
  type ChatAgentKey,
} from "@/server/schemas/chat";

import { getFallbackAssistantReply } from "@/server/ai/chatbot";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sanitizeMultilineText } from "@/lib/sanitize";
import { cn } from "@/lib/utils";
import { benchReviewer, chatAgentCards, chatAgentOrder } from "@/content/chatAgents";
import { getRuntimeUiLocale, runtimeUiCopy } from "@/i18n/runtime-ui";

const CHAT_REQUEST_TIMEOUT_MS = 20_000;
const chatShellClass =
  "fixed inset-x-3 bottom-5 z-50 flex h-[min(640px,calc(100vh-6.5rem))] flex-col overflow-hidden rounded-2xl border border-border/60 bg-background/95 text-foreground shadow-[0_24px_80px_-30px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[600px] sm:w-[380px] sm:max-w-[calc(100vw-2rem)]";
const chatHeaderClass =
  "relative flex shrink-0 items-center justify-between overflow-hidden border-b border-border/60 bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-800 p-4 text-white";
const assistantBubbleClass =
  "rounded-tl-sm border border-border/60 bg-card/95 text-card-foreground shadow-[0_2px_10px_-3px_rgba(0,0,0,0.08)] backdrop-blur-md";
const userBubbleClass =
  "rounded-tr-sm bg-zinc-950 text-white shadow-md";
const messageAvatarAssistantClass =
  "bg-linear-to-br from-zinc-900 to-zinc-700 text-white shadow-xs ring-1 ring-border/50";
const messageAvatarUserClass =
  "bg-primary text-primary-foreground";
const chatOpenButtonClass =
  "fixed bottom-5 right-4 z-50 rounded-full border border-border/70 bg-foreground p-3.5 text-background shadow-2xl transition-shadow hover:shadow-3xl sm:bottom-24 sm:right-6 sm:p-4";

type SpeechRecognitionConstructor = new () => {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionEventLike = {
  results: ArrayLike<
    ArrayLike<{
      transcript: string;
    }>
  >;
};

type SpeechRecognitionErrorEventLike = {
  error: string;
};

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  agent?: {
    key: ChatAgentKey;
    title: string;
    description: string;
  };
  reviewedBy?: string;
  action?: {
    label: string;
    link: string;
  };
  suggestions?: string[];
  source?: string;
  model?: string;
  degraded?: boolean;
}

type ChatResponse = {
  content: string;
  agent?: ChatAgentKey;
  agentTitle?: string;
  agentDescription?: string;
  reviewedBy?: string;
  source?: string;
  model?: string;
  degraded?: boolean;
  suggestions?: string[];
  action?: {
    label: string;
    link: string;
  };
  error?: string;
};

type AgentMode = "auto" | ChatAgentKey;

function createMessageId() {
  return crypto.randomUUID();
}

function sanitizeChatDraft(value: string) {
  return sanitizeMultilineText(value, { trim: false, maxLength: CHAT_MESSAGE_MAX_LENGTH });
}

function renderInlineContent(content: string, keyPrefix: string) {
  return content
    .split(/(\*\*.*?\*\*|\*.*?\*)/g)
    .filter(Boolean)
    .map((segment, index) => {
      if (segment.startsWith("**") && segment.endsWith("**")) {
        return (
          <strong key={`${keyPrefix}-bold-${index}`} className="font-semibold">
            {segment.slice(2, -2)}
          </strong>
        );
      }

      if (
        segment.startsWith("*") &&
        segment.endsWith("*") &&
        !segment.startsWith("**") &&
        !segment.endsWith("**")
      ) {
        return (
          <em key={`${keyPrefix}-italic-${index}`} className="italic">
            {segment.slice(1, -1)}
          </em>
        );
      }

      return <span key={`${keyPrefix}-text-${index}`}>{segment}</span>;
    });
}

function renderMessageContent(content: string) {
  return content.split("\n\n").map((paragraph, paragraphIndex) => (
    <div
      key={`paragraph-${paragraphIndex}`}
      className={paragraphIndex > 0 ? "mt-4" : undefined}
    >
      {paragraph.split("\n").map((line, lineIndex) => {
        const trimmedLine = line.trim();
        const isBullet = trimmedLine.startsWith("• ");
        const bulletText = isBullet ? trimmedLine.slice(2) : trimmedLine;

        return (
          <div
            key={`line-${paragraphIndex}-${lineIndex}`}
            className={cn(
              "leading-relaxed",
              lineIndex > 0 ? "mt-2" : undefined,
              isBullet ? "flex gap-2" : undefined,
            )}
          >
            {isBullet ? <span aria-hidden>&bull;</span> : null}
            <span>
              {renderInlineContent(
                bulletText,
                `${paragraphIndex}-${lineIndex}`,
              )}
            </span>
          </div>
        );
      })}
    </div>
  ));
}


function subscribeToNothing() {
  return () => {};
}

function getSpeechSupportedSnapshot() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function getSpeechSupportedServerSnapshot() {
  return false;
}

function createWelcomeMessage(): Message {
  const greeting = getFallbackAssistantReply("hello");
  return {
    id: "welcome",
    role: "assistant",
    content: greeting.content,
    agent: {
      key: greeting.agent,
      title: greeting.agentCard.title,
      description: greeting.agentCard.description,
    },
    reviewedBy: benchReviewer.title,
    suggestions: greeting.suggestions,
    source: "fallback",
    degraded: true,
    timestamp: new Date(),
  };
}

export function ChatBot() {
  const locale = useLocale();
  const uiLocale = getRuntimeUiLocale(locale);
  const copy = runtimeUiCopy[uiLocale].chatbot;
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeAgent, setActiveAgent] = useState<AgentMode>("auto");
  const [chatError, setChatError] = useState<string | null>(null);
  const speechSupported = useSyncExternalStore(
    subscribeToNothing,
    getSpeechSupportedSnapshot,
    getSpeechSupportedServerSnapshot,
  );
  const [isDictating, setIsDictating] = useState(false);
  const [dictationStatus, setDictationStatus] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionConstructor> | null>(
    null,
  );
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function openChat() {
    setMessages((current) => (current.length === 0 ? [createWelcomeMessage()] : current));
    setIsOpen(true);
  }

  useEffect(() => {
    const handleOpenChat = () => {
      setMessages((current) => (current.length === 0 ? [createWelcomeMessage()] : current));
      setIsOpen(true);
    };
    window.addEventListener("open-chat", handleOpenChat);
    return () => window.removeEventListener("open-chat", handleOpenChat);
  }, []);

  useEffect(() => {
    // AnimatePresence keeps the closing panel mounted until the fade ends.
    if (dialogRef.current) dialogRef.current.inert = !isOpen;
    if (!isOpen) {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
      const previous = lastFocusedElementRef.current;
      if (previous) {
        // The original launcher unmounts after its exit animation.
        const target =
          previous.isConnected && previous !== document.body && !dialogRef.current?.contains(previous)
            ? previous
            : triggerButtonRef.current;
        target?.focus();
        lastFocusedElementRef.current = null;
      }
      return;
    }

    lastFocusedElementRef.current = document.activeElement as HTMLElement | null;

    const timeout = window.setTimeout(() => {
      composerRef.current?.focus();
    }, 20);

    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  function closeChat() {
    setIsOpen(false);
    setIsDictating(false);
    setDictationStatus(null);
  }

  function closeForNavigation(event: { preventDefault(): void }, href?: string) {
    // Let the destination take focus instead of returning to the chat launcher.
    lastFocusedElementRef.current = null;
    closeChat();
    // On the home page the section is already mounted, so its mount effect won't run.
    const id = href?.match(/^\/#(contact|services|pricing)$/)?.[1];
    const destination = id && document.getElementById(id);
    if (destination) {
      event.preventDefault();
      // Avoid a fragment popstate cancelling the pending reveal.
      const hash = `#${destination.id}`;
      if (window.location.hash !== hash) window.history.pushState(null, "", hash);
      destination.dispatchEvent(new Event("chat:reveal"));
    }
  }

  function handleDialogKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeChat();
      return;
    }

    if (event.key !== "Tab" || !dialogRef.current) {
      return;
    }

    const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
      'button, [href], textarea, input, select, [tabindex]:not([tabindex="-1"])',
    );
    if (focusableElements.length === 0) {
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  function stopDictation() {
    const recognition = recognitionRef.current;
    if (recognition) {
      // The composer unlocks right away; a result delivered while the recognizer
      // winds down must not overwrite what the user types next
      recognition.onresult = null;
      recognition.stop();
    }
    recognitionRef.current = null;
    setIsDictating(false);
    setDictationStatus(copy.dictationStopped);
  }

  function startDictation() {
    const RecognitionCtor =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setDictationStatus(copy.dictationUnavailable);
      return;
    }

    if (isDictating) {
      stopDictation();
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = speechRecognitionLang(uiLocale);

    // The composer is locked while dictating, so this is the text to append to.
    // Each result event carries the whole utterance so far (interim included),
    // so it replaces the previous dictation instead of adding to it.
    const draftBeforeDictation = input;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ");

      setInput(
        sanitizeChatDraft(
          `${draftBeforeDictation.trimEnd()}${draftBeforeDictation.trim() ? " " : ""}${transcript}`.slice(
            0,
            CHAT_MESSAGE_MAX_LENGTH,
          ),
        ),
      );
      setDictationStatus(copy.dictationCaptured);
    };

    recognition.onerror = (event) => {
      setDictationStatus(
        event.error === "not-allowed"
          ? copy.dictationDenied
          : copy.dictationFailed,
      );
      setIsDictating(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsDictating(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    setIsDictating(true);
    setDictationStatus(copy.dictationListening);
    recognition.start();
  }

  async function sendMessage(text = input) {
    if (isTyping) {
      return;
    }

    const parsedMessage = chatMessageSchema.safeParse({
      role: "user",
      content: text,
    });

    if (!parsedMessage.success) {
      setChatError(copy.messagesLengthError.replace("{max}", String(CHAT_MESSAGE_MAX_LENGTH)));
      return;
    }

    const sanitizedText = parsedMessage.data.content;

    const userMessage: Message = {
      id: createMessageId(),
      role: "user",
      content: sanitizedText,
      timestamp: new Date(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsTyping(true);
    setChatError(null);

    let rateLimitNotice: string | undefined;
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(
        () => controller.abort(),
        CHAT_REQUEST_TIMEOUT_MS,
      );
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
          agent: activeAgent === "auto" ? undefined : activeAgent,
          locale: uiLocale,
        }),
      });
      window.clearTimeout(timeout);

      const data = (await response
        .json()
        .catch(() => null)) as ChatResponse | null;

      if (!response.ok) {
        const retryAfter = response.headers.get("Retry-After");
        const message = typeof data?.error === "string" && data.error ? data.error : copy.requestFailed;
        if (response.status === 429) {
          rateLimitNotice = retryAfter
            ? `${message} ${copy.retryAfter.replace("{seconds}", retryAfter)}`
            : message;
        }
        throw new Error(message);
      }

      if (!data) {
        throw new Error("The assistant returned an empty response.");
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: createMessageId(),
          role: "assistant",
          content: data.content,
          agent:
            data.agent && data.agentTitle && data.agentDescription
              ? {
                  key: data.agent,
                  title: data.agentTitle,
                  description: data.agentDescription,
                }
              : undefined,
          reviewedBy: data.reviewedBy,
          action: data.action
            ? sanitizeChatAction(data.action, {
                label: data.action.label,
                link: "/#contact",
              })
            : undefined,
          suggestions: data.suggestions,
          source: data.source,
          model: data.model,
          degraded: data.degraded,
          timestamp: new Date(),
        },
      ]);

      if (data.degraded || data.source === "fallback") {
        setChatError(
          copy.aiUnavailable,
        );
      }
    } catch (error) {
      console.error("Chat widget error:", error);
      const fallback = getFallbackAssistantReply(
        sanitizedText,
        activeAgent === "auto" ? undefined : activeAgent,
      );

      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: createMessageId(),
          role: "assistant",
          content: fallback.content,
          agent: {
            key: fallback.agent,
            title: fallback.agentCard.title,
            description: fallback.agentCard.description,
          },
          reviewedBy: benchReviewer.title,
          action: fallback.action
            ? sanitizeChatAction(fallback.action, {
                label: fallback.action.label,
                link: "/#contact",
              })
            : undefined,
          suggestions: fallback.suggestions,
          source: "fallback",
          degraded: true,
          timestamp: new Date(),
        },
      ]);

      if (error instanceof DOMException && error.name === "AbortError") {
        setChatError(
          `${copy.timeoutError} ${copy.aiUnavailable}`,
        );
      } else {
        setChatError(rateLimitNotice ?? copy.aiUnavailable);
      }
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.96 }}
            onClick={openChat}
            className={chatOpenButtonClass}
            aria-label={copy.openChat}
            aria-haspopup="dialog"
            aria-controls="mt-chat-dialog"
            ref={triggerButtonRef}
          >
            <MessageCircle size={28} />
            <span className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-background bg-green-500 animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 20, scale: 0.95, filter: "blur(10px)" }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className={chatShellClass}
            id="mt-chat-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mt-chat-title"
            aria-describedby="mt-chat-description"
            onKeyDown={handleDialogKeyDown}
            ref={dialogRef}
          >
            <div className={chatHeaderClass}>
              {/* Subtle ambient glow behind header */}
              <div className="absolute inset-0 bg-linear-to-b from-white/10 to-transparent pointer-events-none" />
              <div className="relative z-10 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-md">
                  <Bot size={22} className="drop-shadow-xs" />
                </div>
                <div>
                  <h3 id="mt-chat-title" className="font-semibold tracking-tight">
                    {copy.title}
                  </h3>
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-white/80">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                    </span>
                    {copy.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeChat}
                className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full text-white/80 transition-all hover:bg-white/10 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900"
                aria-label={copy.closeChat}
              >
                <X size={18} />
              </button>
            </div>

            <div className="border-b border-border/40 bg-muted/50 p-2 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <p id="mt-chat-description">
                {copy.generalInfoOnly}
              </p>
            </div>

            <div className="shrink-0 border-b border-border bg-card px-3 py-3">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {copy.routeTo}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {activeAgent === "auto"
                    ? copy.autoRoutingByIssue
                    : chatAgentCards[activeAgent].description}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveAgent("auto")}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs transition-all",
                    activeAgent === "auto"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground",
                  )}
                >
                  {copy.auto}
                </button>
                {chatAgentOrder.map((agentKey) => (
                  <button
                    key={agentKey}
                    type="button"
                    onClick={() => setActiveAgent(agentKey)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs transition-all",
                      activeAgent === agentKey
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground",
                    )}
                  >
                    {chatAgentCards[agentKey].shortTitle}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="scrollbar-hide flex-1 space-y-5 overflow-y-auto bg-linear-to-b from-transparent to-muted/20 p-3 sm:space-y-6 sm:p-4"
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="Chat conversation"
            >
              {messages.map((message, idx) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: idx === messages.length - 1 ? 0.1 : 0, duration: 0.3 }}
                  className={cn(
                    "flex flex-col gap-2",
                    message.role === "user" ? "items-end" : "items-start",
                  )}
                >
                  <div
                    className={cn(
                      "flex max-w-[88%] gap-2.5",
                      message.role === "user" ? "flex-row-reverse" : "flex-row",
                    )}
                  >
                    <div
                      className={cn(
                        "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-xs ring-1 ring-border/50",
                        message.role === "assistant"
                          ? messageAvatarAssistantClass
                          : messageAvatarUserClass,
                      )}
                    >
                      {message.role === "assistant" ? (
                        <Bot size={13} />
                      ) : (
                        <User size={13} />
                      )}
                    </div>

                    <div
                      className={cn(
                        "rounded-[20px] p-3.5 text-[13.5px] leading-relaxed shadow-xs",
                        message.role === "user"
                          ? userBubbleClass
                          : assistantBubbleClass,
                      )}
                    >
                      {message.role === "assistant" && message.agent ? (
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground">
                            {message.agent.title}
                          </span>
                          {message.reviewedBy ? (
                            <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                              {message.reviewedBy}
                            </span>
                          ) : null}
                          {message.degraded ? (
                            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-800">
                              {copy.generalGuidanceOnly}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {renderMessageContent(message.content)}

                      {message.role === "assistant" &&
                      (message.source || message.model) ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                          {message.source ? (
                            <span className="rounded-full bg-muted px-2 py-1">
                              {message.source}
                            </span>
                          ) : null}
                          {message.model ? (
                            <span className="rounded-full bg-muted px-2 py-1">
                              {message.model}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {message.action ? (
                        <div className="mt-3 border-t border-border/10 pt-3">
                          <Button
                            asChild
                            size="sm"
                            variant="secondary"
                            className="h-8 w-full bg-zinc-950 text-xs text-white shadow-xs transition-all hover:bg-zinc-800 hover:shadow-md"
                          >
                            <Link
                              href={localizeHref(pathname, message.action.link)}
                              onNavigate={(event) => closeForNavigation(event, message.action?.link)}
                            >
                              {message.action.label}{" "}
                              <ExternalLink size={10} className="ml-2 opacity-70" />
                            </Link>
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {message.role === "assistant" && message.suggestions ? (
                    <div className="ml-9 flex flex-wrap gap-2">
                      {message.suggestions.map((suggestion) => (
                        <button
                          key={`${message.id}-${suggestion}`}
                          disabled={isTyping}
                          onClick={() => sendMessage(suggestion)}
                          className="rounded-full border border-border/50 bg-card/60 px-3 py-1.5 text-[11px] font-medium text-muted-foreground shadow-xs backdrop-blur-xs transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-background hover:text-foreground hover:shadow-md active:translate-y-0"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </motion.div>
              ))}

              {isTyping ? (
                <motion.div
                  initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  className="flex items-end gap-2.5"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-zinc-800 to-zinc-950 text-white shadow-xs ring-1 ring-border/50">
                    <Bot size={13} />
                  </div>
                  <div className="rounded-[20px] rounded-bl-sm border border-border/40 bg-card/80 p-3.5 shadow-xs backdrop-blur-md">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      {activeAgent === "auto"
                        ? copy.routingAndReviewing
                        : `${chatAgentCards[activeAgent].title} ${copy.respondingSuffix}`}
                    </div>
                    <div className="flex items-center gap-1.5 py-1">
                      <motion.span
                        animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0 }}
                        className="h-1.5 w-1.5 rounded-full bg-foreground/40"
                      />
                      <motion.span
                        animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.15 }}
                        className="h-1.5 w-1.5 rounded-full bg-foreground/40"
                      />
                      <motion.span
                        animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                        className="h-1.5 w-1.5 rounded-full bg-foreground/40"
                      />
                    </div>
                  </div>
                </motion.div>
              ) : null}

              <div ref={messagesEndRef} className="h-2" />
            </div>

            <div className="shrink-0 border-t border-border/40 bg-card/60 p-4 backdrop-blur-xl">
              {chatError ? (
                <div
                  className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"
                  role="status"
                  aria-live="polite"
                >
                  {chatError}
                </div>
              ) : null}
              {dictationStatus ? (
                <div
                  className="mb-3 rounded-xl border border-muted bg-muted/30 px-3 py-2 text-sm text-foreground backdrop-blur-xs"
                  role="status"
                  aria-live="polite"
                >
                  {dictationStatus}
                </div>
              ) : null}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void sendMessage();
                }}
                className="relative flex items-end gap-2 rounded-2xl border border-border/60 bg-background/50 p-1.5 shadow-xs ring-1 ring-transparent transition-all focus-within:ring-border/80 hover:border-border/80"
              >
                <label htmlFor="chat-composer" className="sr-only">
                  {copy.askQuestion}
                </label>
                <Textarea
                  ref={composerRef}
                  id="chat-composer"
                  value={input}
                  onChange={(event) =>
                    setInput(sanitizeChatDraft(event.target.value))
                  }
                  onKeyDown={(event) => {
                    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void sendMessage();
                    }
                  }}
                  maxLength={CHAT_MESSAGE_MAX_LENGTH}
                  placeholder={copy.placeholder}
                  className="min-h-[44px] max-h-[120px] flex-1 resize-none border-0 bg-transparent px-3 py-2.5 text-sm shadow-none focus-visible:ring-0"
                  disabled={isTyping || isDictating}
                  aria-describedby="chat-composer-meta"
                />
                <div className="flex shrink-0 items-center gap-1.5 pb-1 pr-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={startDictation}
                    disabled={!speechSupported || isTyping}
                    aria-label={
                      isDictating
                        ? copy.stopDictation
                        : speechSupported
                          ? copy.startDictation
                          : copy.dictationUnsupported
                    }
                    className="h-8 w-8 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    {isDictating ? (
                      <MicOff size={16} className="animate-pulse text-red-500" />
                    ) : (
                      <Mic size={16} />
                    )}
                  </Button>
                  <Button
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    size="icon"
                    aria-label={copy.sendMessage}
                    className={cn(
                      "h-8 w-8 rounded-full transition-all duration-300",
                      input.trim()
                        ? "bg-zinc-950 text-white shadow-md hover:scale-105"
                        : "bg-muted text-muted-foreground opacity-50"
                    )}
                  >
                    {isTyping ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Send size={14} className={cn(input.trim() && "translate-x-px")} />
                    )}
                  </Button>
                </div>
              </form>
              <div
                id="chat-composer-meta"
                className="mt-2.5 flex items-center justify-between gap-3 px-1 text-xs tracking-wide text-muted-foreground"
              >
                <span>
                  {copy.enterToSend}
                </span>
                <span>{input.length}/{CHAT_MESSAGE_MAX_LENGTH}</span>
              </div>
              <div className="mt-2 text-center">
                <Link
                  href={localizeHref(pathname, "/#contact")}
                  onNavigate={(event) => closeForNavigation(event, "/#contact")}
                  className="inline-flex items-center gap-1 text-[10px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {copy.requestReview}{" "}
                  <ArrowRight size={8} />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
