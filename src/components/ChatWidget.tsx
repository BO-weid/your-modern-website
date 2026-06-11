import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, RotateCcw, ChevronDown } from 'lucide-react';
import { marked } from 'marked';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
}

interface SessionData {
  messages: Message[];
  userCount: number;
}

// ── Config ────────────────────────────────────────────────────────────────────

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content: "Bonjour, je suis l'assistant virtuel de WeiD Education. Comment puis-je vous aider ?",
};

const MAX_USER_MESSAGES = 8;
const SESSION_KEY = 'weid-chat-session';

const LIMIT_MESSAGE =
  'Vous avez atteint la limite de messages pour cette session. ' +
  'Pour aller plus loin, n\'hésitez pas à nous contacter via le formulaire de contact ' +
  'ou venir découvrir WeiD lors de nos Journées Portes Ouvertes.';

const ERROR_MESSAGE =
  'Désolé, je rencontre un problème technique. Réessayez dans quelques instants ' +
  'ou contactez-nous directement via le formulaire de contact.';

// ── Helpers ───────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2);
}

function parseMarkdown(text: string): string {
  marked.setOptions({ breaks: true });
  return marked.parse(text) as string;
}

function loadSession(): SessionData {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return { messages: [WELCOME_MESSAGE], userCount: 0 };
    const data = JSON.parse(raw) as SessionData;
    return {
      messages: data.messages?.length ? data.messages : [WELCOME_MESSAGE],
      userCount: data.userCount ?? 0,
    };
  } catch {
    return { messages: [WELCOME_MESSAGE], userCount: 0 };
  }
}

function saveSession(data: SessionData) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
  } catch { /* quota exceeded, ignore */ }
}

// ── Composants internes ───────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-1">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="block w-2 h-2 rounded-full bg-primary/70"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.55, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

function AssistantBubble({ content, isError }: { content: string; isError?: boolean }) {
  return (
    <div className="flex items-start gap-2.5 max-w-[92%]">
      {/* Avatar */}
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mt-0.5">
        <span className="text-primary font-serif font-bold text-xs">W</span>
      </div>
      <div
        className={`rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed ${
          isError
            ? 'bg-destructive/10 text-destructive border border-destructive/20'
            : 'bg-card/80 text-foreground border border-border/40'
        }`}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
      />
    </div>
  );
}

function UserBubble({ content }: { content: string }) {
  return (
    <div className="flex justify-end max-w-[92%] ml-auto">
      <div className="rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm leading-relaxed bg-primary text-primary-foreground">
        {content}
      </div>
    </div>
  );
}

// ── Composant principal ───────────────────────────────────────────────────────

export function ChatWidget() {
  const [isOpen, setIsOpen]       = useState(false);
  const [messages, setMessages]   = useState<Message[]>(() => loadSession().messages);
  const [userCount, setUserCount] = useState(() => loadSession().userCount);
  const [input, setInput]         = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef       = useRef<HTMLTextAreaElement>(null);

  const isLimited = userCount >= MAX_USER_MESSAGES;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Save session on changes
  useEffect(() => {
    saveSession({ messages, userCount });
  }, [messages, userCount]);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const buildHistory = useCallback(() => {
    return messages
      .filter(m => m.id !== 'welcome' && !m.isError)
      .map(m => ({ role: m.role, content: m.content }));
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading || isLimited) return;

    const userMsg: Message = { id: uid(), role: 'user', content: text };
    const newMessages = [...messages, userMsg];
    const newCount    = userCount + 1;

    setMessages(newMessages);
    setUserCount(newCount);
    setInput('');
    setIsLoading(true);

    // Si on vient d'atteindre la limite, on répond quand même la dernière question
    // puis on affiche le message de limite
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: text,
          history: buildHistory(),
        }),
        signal: AbortSignal.timeout(30_000),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: ERROR_MESSAGE }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const assistantMsg: Message = { id: uid(), role: 'assistant', content: data.answer };
      const updated = [...newMessages, assistantMsg];

      // Ajout du message de limite si on vient de l'atteindre
      if (newCount >= MAX_USER_MESSAGES) {
        updated.push({ id: uid(), role: 'assistant', content: LIMIT_MESSAGE });
      }

      setMessages(updated);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ERROR_MESSAGE;
      const isTimeout = msg.includes('timeout') || msg.includes('abort') || msg.includes('AbortError');
      setMessages(prev => [
        ...prev,
        { id: uid(), role: 'assistant', content: isTimeout ? ERROR_MESSAGE : msg, isError: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, isLimited, messages, userCount, buildHistory]);

  const resetSession = useCallback(() => {
    setMessages([WELCOME_MESSAGE]);
    setUserCount(0);
    setInput('');
    setIsLoading(false);
    sessionStorage.removeItem(SESSION_KEY);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 96) + 'px';
  };

  return (
    <>
      {/* ── Panneau de chat ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className={`
              fixed z-[9999] shadow-2xl border border-border/40
              flex flex-col overflow-hidden
              /* Mobile : plein écran */
              inset-0 rounded-none
              /* Desktop : encart en bas à droite */
              sm:inset-auto sm:bottom-24 sm:right-6
              sm:w-[400px] sm:h-[580px] sm:max-h-[80vh]
              sm:rounded-2xl
              bg-background
            `}
            style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/40 bg-card/60 backdrop-blur-sm flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                <span className="text-primary font-serif font-bold text-sm">W</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">Assistant WeiD</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-foreground/50">En ligne</span>
                </div>
              </div>
              {/* Compteur */}
              <span className="text-xs text-foreground/40 tabular-nums">
                {userCount}/{MAX_USER_MESSAGES}
              </span>
              {/* Fermer (desktop) */}
              <button
                onClick={() => setIsOpen(false)}
                className="hidden sm:flex w-7 h-7 items-center justify-center rounded-lg hover:bg-foreground/10 text-foreground/50 hover:text-foreground transition-colors"
                aria-label="Fermer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              {/* Fermer (mobile) */}
              <button
                onClick={() => setIsOpen(false)}
                className="sm:hidden flex w-7 h-7 items-center justify-center rounded-lg hover:bg-foreground/10 text-foreground/50 hover:text-foreground transition-colors"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Zone messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 overscroll-contain">
              {messages.map(msg =>
                msg.role === 'assistant' ? (
                  <AssistantBubble key={msg.id} content={msg.content} isError={msg.isError} />
                ) : (
                  <UserBubble key={msg.id} content={msg.content} />
                )
              )}

              {/* Indicateur "en train d'écrire" */}
              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                    <span className="text-primary font-serif font-bold text-xs">W</span>
                  </div>
                  <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-card/80 border border-border/40">
                    <TypingDots />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Zone de saisie */}
            <div className="flex-shrink-0 border-t border-border/40 bg-card/40 backdrop-blur-sm">
              {isLimited ? (
                <div className="px-4 py-3 text-center text-xs text-foreground/50">
                  Limite atteinte ·
                  <button
                    onClick={resetSession}
                    className="ml-1 text-primary hover:underline focus:outline-none"
                  >
                    Nouvelle conversation
                  </button>
                </div>
              ) : (
                <div className="flex items-end gap-2 px-3 py-3">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Posez votre question..."
                    rows={1}
                    disabled={isLoading}
                    className="
                      flex-1 resize-none bg-transparent text-foreground text-sm
                      placeholder:text-foreground/30
                      border border-border/40 rounded-xl px-3 py-2.5
                      focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30
                      transition-colors disabled:opacity-40
                      min-h-[40px] max-h-24
                    "
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!input.trim() || isLoading}
                    aria-label="Envoyer"
                    className="
                      flex-shrink-0 w-10 h-10 rounded-xl bg-primary hover:bg-primary/85
                      flex items-center justify-center
                      transition-all duration-150
                      disabled:opacity-30 disabled:cursor-not-allowed
                      active:scale-95
                    "
                  >
                    <Send className="w-4 h-4 text-primary-foreground" />
                  </button>
                </div>
              )}

              {/* Reset discret */}
              {!isLimited && messages.length > 1 && (
                <div className="px-4 pb-2 flex justify-center">
                  <button
                    onClick={resetSession}
                    className="flex items-center gap-1 text-[11px] text-foreground/30 hover:text-foreground/60 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Réinitialiser la conversation
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bulle d'appel ───────────────────────────────────────────────── */}
      <motion.button
        onClick={() => setIsOpen(o => !o)}
        aria-label={isOpen ? 'Fermer le chat' : 'Ouvrir le chat'}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className={`
          fixed bottom-6 right-6 z-[9998]
          w-14 h-14 sm:w-16 sm:h-16 rounded-full
          bg-primary shadow-lg
          flex items-center justify-center
          transition-shadow duration-200
          hover:shadow-[0_8px_32px_rgba(0,0,0,0.4),0_0_0_2px_rgba(255,255,255,0.1)]
          focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60
        `}
        style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.35)' }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6 text-primary-foreground" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <MessageCircle className="w-6 h-6 text-primary-foreground" />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Badge "non lu" (si message reçu et panneau fermé) */}
        {hasUnread && !isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-background animate-pulse" />
        )}
      </motion.button>
    </>
  );
}

export default ChatWidget;
