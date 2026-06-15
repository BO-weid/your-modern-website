import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, RotateCcw, ChevronDown, ArrowRight } from 'lucide-react';
import { marked } from 'marked';
import { useNavigate } from 'react-router-dom';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Action {
  label: string;
  url: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actions?: Action[];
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

// URLs autorisées pour les boutons d'action (sécurité — doit correspondre aux vraies routes du site)
const ALLOWED_URLS = new Set([
  // Formations ECG
  '/formations/prepa-ecg',
  '/formations/prepa-ecg/resultats',
  '/formations/prepa-ecg/admission',
  '/formations/prepa-ecg/majeures',
  '/formations/prepa-ecg/cube',
  '/formations/prepa-ecg/stages',
  // Formations Scientifique
  '/formations/prepa-scientifique',
  '/formations/prepa-scientifique/admission',
  // Compatibilité ancienne URL (redirect existant sur le site)
  '/formations/prepa-mpsi',
  // School Talents
  '/formations/weid-school-talents',
  '/formations/weid-school-talents/admission',
  '/formations/weid-school-talents/philosophie',
  '/formations/weid-school-talents/temoignages',
  // Compatibilité ancienne URL
  '/formations/school-talents',
  // Vie étudiante et infos
  '/portes-ouvertes',
  '/candidature',
  '/contact',
  '/campus',
  '/hebergement-restauration',
  '/boursiers',
  '/temoignages',
  '/faq',
  '/notre-histoire',
  '/vision-pedagogique',
  '/blog',
  '/recrutement',
]);

const LIMIT_MESSAGE =
  "Vous avez atteint la limite de messages pour cette session. " +
  "Pour aller plus loin, contactez-nous via le formulaire ou venez nous rencontrer lors des Journées Portes Ouvertes.";

const ERROR_MESSAGE =
  "Problème technique momentané. Réessayez dans quelques instants ou contactez-nous via le formulaire de contact.";

// ── Helpers ───────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2);
}

function parseMarkdown(text: string): string {
  marked.setOptions({ breaks: true });
  return marked.parse(text) as string;
}

/**
 * Extrait le bloc [ACTIONS]...[/ACTIONS] de la réponse Claude.
 * Retourne le texte nettoyé + les actions validées.
 * Silencieux sur tout JSON malformé ou URL non autorisée.
 */
function parseActions(raw: string): { text: string; actions: Action[] } {
  const blockMatch = raw.match(/\[ACTIONS\]([\s\S]*?)\[\/ACTIONS\]/);
  if (!blockMatch) return { text: raw.trim(), actions: [] };

  const text = raw.replace(/\[ACTIONS\][\s\S]*?\[\/ACTIONS\]/, '').trim();
  const actions: Action[] = [];

  for (const line of blockMatch[1].trim().split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed) as { label?: unknown; url?: unknown };
      if (
        typeof parsed.label === 'string' && parsed.label.length > 0 &&
        typeof parsed.url === 'string' && ALLOWED_URLS.has(parsed.url)
      ) {
        actions.push({ label: parsed.label, url: parsed.url });
      }
    } catch {
      // JSON malformé → ignorer silencieusement
    }
  }

  return { text, actions: actions.slice(0, 2) };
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
  } catch { /* quota exceeded */ }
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

function ActionButtons({
  actions,
  onNavigate,
}: {
  actions: Action[];
  onNavigate: (url: string) => void;
}) {
  if (!actions.length) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-2.5">
      {actions.map(action => (
        <button
          key={action.url}
          onClick={() => onNavigate(action.url)}
          className="
            inline-flex items-center gap-1.5
            px-3 py-1.5 rounded-lg
            text-xs font-medium
            border border-primary/40 text-primary
            hover:bg-primary/10 hover:border-primary/70
            transition-all duration-150
            active:scale-95
          "
        >
          {action.label}
          <ArrowRight className="w-3 h-3 opacity-70" />
        </button>
      ))}
    </div>
  );
}

function AssistantBubble({
  content,
  actions,
  isError,
  onNavigate,
}: {
  content: string;
  actions?: Action[];
  isError?: boolean;
  onNavigate: (url: string) => void;
}) {
  return (
    <div className="flex items-start gap-2.5 max-w-[92%]">
      {/* Avatar */}
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mt-0.5">
        <span className="text-primary font-serif font-bold text-xs">W</span>
      </div>
      <div className="flex flex-col gap-0">
        <div
          className={`
            rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed
            [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:my-1.5
            [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:my-1.5
            [&_li]:my-0.5 [&_li]:leading-snug
            [&_p]:mb-2 [&_p:last-child]:mb-0
            [&_strong]:font-semibold
            ${isError
              ? 'bg-destructive/10 text-destructive border border-destructive/20'
              : 'bg-card/80 text-foreground border border-border/40'
            }
          `}
          dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
        />
        {actions && actions.length > 0 && (
          <ActionButtons actions={actions} onNavigate={onNavigate} />
        )}
      </div>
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
  const navigate = useNavigate();

  const [isOpen, setIsOpen]           = useState(false);
  const [messages, setMessages]       = useState<Message[]>(() => loadSession().messages);
  const [userCount, setUserCount]     = useState(() => loadSession().userCount);
  const [input, setInput]             = useState('');
  const [isLoading, setIsLoading]     = useState(false);
  const [hasUnread, setHasUnread]     = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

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
      setShowTooltip(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Tooltip : apparaît après 8s si le panneau n'a jamais été ouvert cette session
  useEffect(() => {
    const alreadySeen = sessionStorage.getItem('weid-tooltip-seen');
    if (alreadySeen) return;

    const showTimer = setTimeout(() => {
      if (!isOpen) setShowTooltip(true);
    }, 8000);

    return () => clearTimeout(showTimer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Masque le tooltip après 6s d'affichage
  useEffect(() => {
    if (!showTooltip) return;
    const hideTimer = setTimeout(() => {
      setShowTooltip(false);
      sessionStorage.setItem('weid-tooltip-seen', '1');
    }, 6000);
    return () => clearTimeout(hideTimer);
  }, [showTooltip]);

  // Navigate via React Router + ferme le panneau
  const handleNavigate = useCallback((url: string) => {
    setIsOpen(false);
    navigate(url);
  }, [navigate]);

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

      // Parser la réponse pour extraire le texte et les boutons d'action
      const { text: cleanText, actions } = parseActions(data.answer);

      const assistantMsg: Message = {
        id: uid(),
        role: 'assistant',
        content: cleanText,
        actions: actions.length > 0 ? actions : undefined,
      };

      const updated = [...newMessages, assistantMsg];

      // Message de limite si atteinte
      if (newCount >= MAX_USER_MESSAGES) {
        updated.push({
          id: uid(),
          role: 'assistant',
          content: LIMIT_MESSAGE,
          actions: [{ label: 'Nous contacter', url: '/contact' }],
        });
      }

      setMessages(updated);

      // Notifier si panneau fermé
      if (!isOpen) setHasUnread(true);

    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ERROR_MESSAGE;
      const isTimeout = msg.includes('timeout') || msg.includes('abort') || msg.includes('AbortError');
      setMessages(prev => [
        ...prev,
        { id: uid(), role: 'assistant', content: isTimeout ? ERROR_MESSAGE : ERROR_MESSAGE, isError: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, isLimited, messages, userCount, buildHistory, isOpen]);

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
              inset-0 rounded-none
              sm:inset-auto sm:bottom-24 sm:left-6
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
              <span className="text-xs text-foreground/40 tabular-nums">
                {userCount}/{MAX_USER_MESSAGES}
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="hidden sm:flex w-7 h-7 items-center justify-center rounded-lg hover:bg-foreground/10 text-foreground/50 hover:text-foreground transition-colors"
                aria-label="Réduire"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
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
                  <AssistantBubble
                    key={msg.id}
                    content={msg.content}
                    actions={msg.actions}
                    isError={msg.isError}
                    onNavigate={handleNavigate}
                  />
                ) : (
                  <UserBubble key={msg.id} content={msg.content} />
                )
              )}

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
                  Limite atteinte ·{' '}
                  <button
                    onClick={resetSession}
                    className="text-primary hover:underline focus:outline-none"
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

              {!isLimited && messages.length > 1 && (
                <div className="px-4 pb-2.5 flex justify-center">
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

      {/* ── Tooltip d'invite ────────────────────────────────────────────── */}
      <AnimatePresence>
        {showTooltip && !isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -12, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="fixed bottom-8 left-20 sm:left-24 z-[9997] max-w-[220px]"
          >
            <div
              className="
                relative bg-background border border-border/50 rounded-2xl rounded-bl-sm
                px-4 py-3 shadow-xl text-sm text-foreground leading-snug cursor-pointer
              "
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
              onClick={() => { setIsOpen(true); setShowTooltip(false); }}
            >
              Une question sur nos formations ?
              {/* Petite flèche vers la bulle */}
              <span className="absolute -bottom-2 left-4 w-3 h-3 bg-background border-b border-l border-border/50 rotate-[-45deg]" />
            </div>

            {/* Croix de fermeture discrète */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
                sessionStorage.setItem('weid-tooltip-seen', '1');
              }}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-muted border border-border/40 flex items-center justify-center text-foreground/50 hover:text-foreground transition-colors"
              aria-label="Fermer"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bulle d'appel ───────────────────────────────────────────────── */}
      <motion.button
        onClick={() => setIsOpen(o => !o)}
        aria-label={isOpen ? 'Fermer le chat' : 'Ouvrir le chat'}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="
          fixed bottom-6 left-6 z-[9998]
          w-14 h-14 sm:w-16 sm:h-16 rounded-full
          bg-primary
          flex items-center justify-center
          focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60
        "
        style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.35)' }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <X className="w-6 h-6 text-primary-foreground" />
            </motion.span>
          ) : (
            <motion.span key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <MessageCircle className="w-6 h-6 text-primary-foreground" />
            </motion.span>
          )}
        </AnimatePresence>

        {hasUnread && !isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-background animate-pulse" />
        )}
      </motion.button>
    </>
  );
}

export default ChatWidget;
