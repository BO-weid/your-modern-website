import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, RotateCcw, ChevronDown, ArrowRight, Check } from 'lucide-react';
import { marked } from 'marked';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Action {
  label: string;
  url: string;
}

type LeadType = 'email' | 'telephone' | 'portes_ouvertes'; // telephone → fallback vers email

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  actions?: Action[];
  isError?: boolean;
  systemType?: 'lead_capture';
  leadType?: LeadType;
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
  // Stages
  '/formations/prepa-ecg/stages',
  '/formations/prepa-ecg/stages/pre-rentree',
  '/formations/prepa-ecg/stages/maths-appliquees-2a',
  '/formations/prepa-ecg/stages/summer-camp',
  '/formations/prepa-ecg/stages/weid-ascension',
  '/formations/prepa-ecg/stages/suivi-annuel',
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
  '/brochure',
]);

const LIMIT_MESSAGE =
  "Vous avez atteint la limite de messages pour cette session. " +
  "Notre équipe répond à toutes vos questions via le formulaire de contact ou lors des Journées Portes Ouvertes.";

const ERROR_MESSAGE =
  "Problème technique momentané. Réessayez dans quelques instants ou contactez-nous via le formulaire de contact.";

// ── Helpers ───────────────────────────────────────────────────────────────────

function uid(): string {
  return Math.random().toString(36).slice(2);
}

// Identifiant de session stable (par onglet) — regroupe les échanges d'un visiteur côté admin.
const SID_KEY = 'weid-chat-sid';
function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SID_KEY);
    if (!sid) { sid = uid() + uid(); sessionStorage.setItem(SID_KEY, sid); }
    return sid;
  } catch {
    return 'anon';
  }
}

function parseMarkdown(text: string): string {
  marked.setOptions({ breaks: true });
  return marked.parse(text) as string;
}

/**
 * Extrait [LEAD_CAPTURE] puis [ACTIONS] de la réponse Claude.
 * Retourne le texte nettoyé, les actions et le type de lead éventuel.
 */
function parseResponse(raw: string): { text: string; actions: Action[]; leadType: LeadType | null } {
  // 1. Extraire [LEAD_CAPTURE]
  let leadType: LeadType | null = null;
  let after = raw;
  const leadMatch = raw.match(/\[LEAD_CAPTURE\]([\s\S]*?)\[\/LEAD_CAPTURE\]/);
  if (leadMatch) {
    after = raw.replace(/\[LEAD_CAPTURE\][\s\S]*?\[\/LEAD_CAPTURE\]/, '').trim();
    try {
      const parsed = JSON.parse(leadMatch[1].trim()) as { type?: unknown };
      if (parsed.type === 'email' || parsed.type === 'telephone' || parsed.type === 'portes_ouvertes') {
        leadType = parsed.type;
      }
    } catch { /* ignore */ }
  }

  // 2. Extraire [ACTIONS]
  const blockMatch = after.match(/\[ACTIONS\]([\s\S]*?)\[\/ACTIONS\]/);
  if (!blockMatch) return { text: after.trim(), actions: [], leadType };

  const text = after.replace(/\[ACTIONS\][\s\S]*?\[\/ACTIONS\]/, '').trim();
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
    } catch { /* ignore */ }
  }
  return { text, actions: actions.slice(0, 2), leadType };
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

const BROCHURE_OPTIONS = [
  { value: 'prepa-ecg',          label: 'Prepa ECG' },
  { value: 'prepa-scientifique', label: 'Prepa Scientifique (MPSI / PCSI)' },
  { value: 'school-talents',     label: 'WeiD School Talents' },
  { value: 'toutes',             label: 'Toutes les formations' },
];

function LeadCard({
  leadType,
  contextNote,
  onDismiss,
  onSuccess,
  onNavigate,
}: {
  leadType: LeadType;
  contextNote: string;
  onDismiss: () => void;
  onSuccess: (firstName: string) => void;
  onNavigate: (url: string) => void;
}) {
  const [firstName,    setFirstName]    = useState('');
  const [lastName,     setLastName]     = useState('');
  const [email,        setEmail]        = useState('');
  const [phone,        setPhone]        = useState('');
  const [brochureType, setBrochureType] = useState('');
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState('');

  // portes_ouvertes : bouton de redirection uniquement
  if (leadType === 'portes_ouvertes') {
    return (
      <div className="flex items-start gap-2.5 max-w-[92%]">
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mt-0.5">
          <span className="text-primary font-serif font-bold text-xs">W</span>
        </div>
        <div className="rounded-2xl rounded-tl-sm border border-primary/25 bg-card/80 overflow-hidden w-full">
          <div className="px-4 pt-3 pb-3">
            <p className="text-sm font-semibold text-foreground mb-0.5">Visiter le campus ?</p>
            <p className="text-xs text-foreground/55 mb-3 leading-snug">
              Inscrivez-vous a nos prochaines Journees Portes Ouvertes.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => { onNavigate('/portes-ouvertes'); onDismiss(); }}
                className="flex-1 py-2 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/85 transition-colors active:scale-95"
              >
                S'inscrire aux Portes Ouvertes
              </button>
              <button onClick={onDismiss} className="text-xs text-foreground/35 hover:text-foreground/60 transition-colors whitespace-nowrap">
                Non merci
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // email + telephone (fallback) : formulaire brochure complet
  const submit = async () => {
    if (!firstName.trim()) { setError('Prenom requis.'); return; }
    if (!email.trim() || !/.+@.+\..+/.test(email.trim())) { setError('Email invalide.'); return; }
    if (!brochureType) { setError('Choisissez une brochure.'); return; }
    setLoading(true);
    setError('');
    try {
      const { error } = await supabase.functions.invoke('weid-lead', {
        body: {
          first_name:    firstName.trim(),
          last_name:     lastName.trim(),
          email:         email.trim(),
          phone:         phone.trim() || undefined,
          lead_type:     'email',
          brochure_type: brochureType,
          context_note:  contextNote,
        },
      });
      if (error) throw new Error(error.message || 'Erreur serveur');
      onSuccess(firstName.trim());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.');
      setLoading(false);
    }
  };

  const INPUT = "w-full text-sm bg-background border border-border/50 rounded-lg px-3 py-2 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20 placeholder:text-foreground/30";

  return (
    <div className="flex items-start gap-2.5 max-w-[92%]">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mt-0.5">
        <span className="text-primary font-serif font-bold text-xs">W</span>
      </div>
      <div className="rounded-2xl rounded-tl-sm border border-primary/25 bg-card/80 overflow-hidden w-full">
        <div className="px-4 pt-3 pb-2">
          <p className="text-sm font-semibold text-foreground mb-0.5">Recevoir notre brochure ?</p>
          <p className="text-xs text-foreground/55 mb-3 leading-snug">
            Laissez vos coordonnees, notre equipe vous envoie la brochure choisie.
          </p>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <input type="text" placeholder="Prenom *" value={firstName} onChange={e => setFirstName(e.target.value)} className={INPUT} />
              <input type="text" placeholder="Nom" value={lastName} onChange={e => setLastName(e.target.value)} className={INPUT} />
            </div>
            <input type="email" placeholder="Email *" value={email} onChange={e => setEmail(e.target.value)} className={INPUT} />
            <input type="tel" placeholder="Telephone (optionnel)" value={phone} onChange={e => setPhone(e.target.value)} className={INPUT} />
            <select
              value={brochureType}
              onChange={e => setBrochureType(e.target.value)}
              className={INPUT + " text-foreground/70"}
            >
              <option value="">Brochure souhaitee *</option>
              {BROCHURE_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
        </div>
        <div className="px-4 pb-3 flex items-center gap-3">
          <button
            onClick={submit}
            disabled={loading}
            className="flex-1 py-2 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/85 transition-colors disabled:opacity-50 active:scale-95"
          >
            {loading ? 'Envoi...' : 'Recevoir la brochure'}
          </button>
          <button onClick={onDismiss} className="text-xs text-foreground/35 hover:text-foreground/60 transition-colors whitespace-nowrap">
            Non merci
          </button>
        </div>
      </div>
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
  const [hasEverOpened, setHasEverOpened] = useState(
    () => !!sessionStorage.getItem('weid-chat-opened')
  );
  const [leadCaptureDone, setLeadCaptureDone] = useState(
    () => !!sessionStorage.getItem('weid-lead-done')
  );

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

  // Focus input when panel opens + marquer le premier ouverture
  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      if (!hasEverOpened) {
        setHasEverOpened(true);
        sessionStorage.setItem('weid-chat-opened', '1');
      }
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps


  // Navigate via React Router + ferme le panneau
  const handleNavigate = useCallback((url: string) => {
    setIsOpen(false);
    navigate(url);
  }, [navigate]);

  const buildHistory = useCallback(() => {
    return messages
      .filter(m => m.id !== 'welcome' && !m.isError && m.role !== 'system')
      .map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }));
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
      const { data, error } = await supabase.functions.invoke<{ answer: string }>('weid-chat', {
        body: {
          question: text,
          history: buildHistory(),
          session_id: getSessionId(),
        },
      });

      if (error) throw new Error(error.message || ERROR_MESSAGE);
      if (!data?.answer) throw new Error(ERROR_MESSAGE);

      const { text: cleanText, actions, leadType } = parseResponse(data.answer);

      const assistantMsg: Message = {
        id: uid(),
        role: 'assistant',
        content: cleanText,
        actions: actions.length > 0 ? actions : undefined,
      };

      const updated = [...newMessages, assistantMsg];

      // Injecter la carte lead si Claude en a déclenché une et que pas encore faite
      if (leadType && !leadCaptureDone) {
        updated.push({
          id: uid(),
          role: 'system',
          content: '',
          systemType: 'lead_capture',
          leadType,
        });
      }

      // Message de limite si atteinte
      if (newCount >= MAX_USER_MESSAGES) {
        updated.push({
          id: uid(),
          role: 'assistant',
          content: LIMIT_MESSAGE,
          actions: [
            { label: 'Nous contacter', url: '/contact' },
            { label: 'Journées Portes Ouvertes', url: '/portes-ouvertes' },
          ],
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
  }, [input, isLoading, isLimited, messages, userCount, buildHistory, isOpen, leadCaptureDone]);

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
            className="
              fixed z-[9999] shadow-2xl border border-border/40
              flex flex-col overflow-hidden
              inset-0 rounded-none
              sm:inset-auto sm:right-4 sm:bottom-[180px]
              sm:w-[400px] sm:h-[580px] sm:max-h-[80vh]
              sm:rounded-2xl
              bg-background
            "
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
              {messages.map(msg => {
                if (msg.role === 'system' && msg.systemType === 'lead_capture') {
                  const lt = msg.leadType ?? 'email';
                  const contextNote = messages
                    .filter(m => m.role === 'user')
                    .slice(0, 3)
                    .map(m => m.content)
                    .join(' | ');
                  const dismiss = () => {
                    setMessages(prev => prev.filter(m => m.id !== msg.id));
                    setLeadCaptureDone(true);
                    sessionStorage.setItem('weid-lead-done', '1');
                  };
                  return (
                    <LeadCard
                      key={msg.id}
                      leadType={lt}
                      contextNote={contextNote}
                      onDismiss={dismiss}
                      onNavigate={handleNavigate}
                      onSuccess={(firstName) => {
                        setMessages(prev => prev.map(m =>
                          m.id !== msg.id ? m : {
                            ...m,
                            role: 'assistant' as const,
                            systemType: undefined,
                            content: `Merci ${firstName} ! Notre équipe vous envoie la brochure demandée. N'hésitez pas à poser d'autres questions.`,
                          }
                        ));
                        setLeadCaptureDone(true);
                        sessionStorage.setItem('weid-lead-done', '1');
                      }}
                    />
                  );
                }
                if (msg.role === 'assistant') {
                  return (
                    <AssistantBubble
                      key={msg.id}
                      content={msg.content}
                      actions={msg.actions}
                      isError={msg.isError}
                      onNavigate={handleNavigate}
                    />
                  );
                }
                return <UserBubble key={msg.id} content={msg.content} />;
              })}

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


      {/* ── Bulle d'appel + label "Une question ?" ──────────────────────── */}
      <div className="fixed bottom-24 right-4 z-[9998] flex items-center gap-3">

        {/* Label visible tant que le chat est fermé */}
        <AnimatePresence>
          {!isOpen && (
            <motion.button
              key="label"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ delay: 1.2, duration: 0.4 }}
              onClick={() => setIsOpen(true)}
              className="
                bg-background border border-border/60 rounded-full
                px-4 py-2.5 text-sm font-medium text-foreground
                whitespace-nowrap shadow-lg
                hover:border-primary/50 hover:text-primary transition-colors
                focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60
              "
              style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}
              aria-label="Ouvrir le chat"
            >
              Une question ?
            </motion.button>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setIsOpen(o => !o)}
          aria-label={isOpen ? 'Fermer le chat' : 'Ouvrir le chat'}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="
            relative
            w-14 h-14 sm:w-16 sm:h-16 rounded-full
            bg-primary flex-shrink-0
            flex items-center justify-center
            focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60
          "
          style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.35)' }}
        >
          {/* Ping ring — jusqu'au premier clic */}
          {!isOpen && !hasEverOpened && (
            <span className="absolute inset-0 rounded-full bg-primary/40 animate-ping" />
          )}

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
      </div>
    </>
  );
}

export default ChatWidget;
