import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import ChatbotStats from '@/components/admin/dashboard/ChatbotStats';
import { marked } from 'marked';

interface ChatRow {
  id: string;
  session_id: string | null;
  question: string;
  answer: string;
  lead_proposed: boolean;
  lead_type: string | null;
  lead_captured: boolean;
  lead_captured_at: string | null;
  theme: string | null;
  created_at: string;
}

const PAGE_SIZE = 500;

interface ActionBtn { label: string; url: string; }

// Extrait les blocs [ACTIONS] et [LEAD_CAPTURE] de la réponse et renvoie le
// texte nettoyé (sans balises) + les actions. Le statut du lead vient des
// colonnes lead_*, pas du texte — donc [LEAD_CAPTURE] est simplement retiré ici.
function parseAnswer(raw: string): { text: string; actions: ActionBtn[] } {
  let text = (raw ?? '').replace(/\[LEAD_CAPTURE\][\s\S]*?\[\/LEAD_CAPTURE\]/g, '');

  const actions: ActionBtn[] = [];
  const block = text.match(/\[ACTIONS\]([\s\S]*?)\[\/ACTIONS\]/);
  if (block) {
    for (const line of block[1].trim().split('\n')) {
      const t = line.trim();
      if (!t) continue;
      try {
        const p = JSON.parse(t) as { label?: unknown; url?: unknown };
        if (typeof p.label === 'string' && typeof p.url === 'string') {
          actions.push({ label: p.label, url: p.url });
        }
      } catch { /* ligne non-JSON : ignorée */ }
    }
    text = text.replace(/\[ACTIONS\][\s\S]*?\[\/ACTIONS\]/g, '');
  }
  return { text: text.trim(), actions };
}

// Rendu markdown → HTML (réutilise marked, comme le chat public).
function mdToHtml(text: string): string {
  marked.setOptions({ breaks: true });
  return marked.parse(text) as string;
}

// Version texte brut pour l'aperçu tronqué (retire les symboles markdown).
function toPlain(md: string): string {
  return md
    .replace(/`{1,3}/g, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

// Classes de rendu markdown compact (listes, gras, titres, paragraphes).
const PROSE =
  'text-sm text-foreground/90 break-words ' +
  '[&_ul]:list-disc [&_ul]:pl-4 [&_ul]:my-1 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:my-1 ' +
  '[&_li]:my-0.5 [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_strong]:font-semibold ' +
  '[&_h1]:text-base [&_h1]:font-semibold [&_h1]:mt-2 [&_h2]:font-semibold [&_h2]:mt-2 [&_h3]:font-medium';

export default function AdminChatbotConversations() {
  const [search, setSearch] = useState('');
  const [sessionFilter, setSessionFilter] = useState<string>('all');
  const [groupBySession, setGroupBySession] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const { data = [], isLoading } = useQuery({
    queryKey: ['chatbot_conversations'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('chatbot_conversations' as never)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(PAGE_SIZE);
      if (error) throw error;
      return (data ?? []) as unknown as ChatRow[];
    },
  });

  // Marquer comme lus : enregistre la date du message le plus récent pour faire disparaître le badge.
  useEffect(() => {
    if (data.length > 0) {
      const latest = data[0].created_at;
      localStorage.setItem('weid-admin-chatbot-last-seen', latest);
      queryClient.invalidateQueries({ queryKey: ['chatbot-new-messages-count'] });
    }
  }, [data, queryClient]);

  // Métadonnées par session : nombre de messages + date du premier message.
  const sessionMeta = useMemo(() => {
    const m = new Map<string, { count: number; firstAt: string }>();
    data.forEach((r) => {
      if (!r.session_id) return;
      const e = m.get(r.session_id);
      if (!e) m.set(r.session_id, { count: 1, firstAt: r.created_at });
      else {
        e.count += 1;
        if (r.created_at < e.firstAt) e.firstAt = r.created_at;
      }
    });
    return m;
  }, [data]);

  // Sessions triées par début décroissant (plus récentes d'abord).
  const sessions = useMemo(
    () =>
      Array.from(sessionMeta.entries())
        .sort((a, b) => b[1].firstAt.localeCompare(a[1].firstAt))
        .map(([sid]) => sid),
    [sessionMeta],
  );

  // Numéro simple par session (1 = la plus récente), stable dans la vue.
  const sessionNumber = useMemo(() => {
    const m = new Map<string, number>();
    sessions.forEach((sid, i) => m.set(sid, i + 1));
    return m;
  }, [sessions]);

  // Libellé lisible d'une session (au lieu du hash technique) : « Session N ».
  const sessionLabel = (sid: string | null) => {
    if (!sid) return 'Sans session';
    const n = sessionNumber.get(sid);
    return n ? `Session ${n}` : 'Session';
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((r) => {
      if (sessionFilter !== 'all' && r.session_id !== sessionFilter) return false;
      if (q && !r.question.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data, search, sessionFilter]);

  // Par session, on ne veut afficher le badge « Formulaire rempli » QUE sur
  // le dernier message envoyé avant l'horodatage de soumission (les autres
  // messages de la session ont aussi lead_captured=true à cause du UPDATE
  // par session_id, mais ne correspondent pas au moment précis).
  const formFilledRowIds = useMemo(() => {
    const set = new Set<string>();
    const bySession = new Map<string, ChatRow[]>();
    data.forEach((r) => {
      if (!r.session_id || !r.lead_captured_at) return;
      const arr = bySession.get(r.session_id) ?? [];
      arr.push(r);
      bySession.set(r.session_id, arr);
    });
    bySession.forEach((rows) => {
      const capturedAt = new Date(rows[0].lead_captured_at as string).getTime();
      let best: ChatRow | null = null;
      let bestDelta = Infinity;
      rows.forEach((r) => {
        const t = new Date(r.created_at).getTime();
        if (t <= capturedAt) {
          const delta = capturedAt - t;
          if (delta < bestDelta) { bestDelta = delta; best = r; }
        }
      });
      if (best) set.add(best.id);
    });
    return set;
  }, [data]);

  const grouped = useMemo(() => {
    if (!groupBySession) return null;
    const map = new Map<string, ChatRow[]>();
    filtered.forEach((r) => {
      const key = r.session_id ?? '—';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(r);
    });
    return Array.from(map.entries()).sort((a, b) => {
      const da = a[1][0]?.created_at ?? '';
      const db = b[1][0]?.created_at ?? '';
      return db.localeCompare(da);
    });
  }, [filtered, groupBySession]);

  const fmt = (d: string) => new Date(d).toLocaleString('fr-FR');

  const renderRow = (r: ChatRow) => {
    const { text, actions } = parseAnswer(r.answer);
    const isOpen = expanded.has(r.id);
    return (
      <TableRow key={r.id}>
        <TableCell className="text-xs text-muted-foreground whitespace-nowrap align-top">
          {fmt(r.created_at)}
        </TableCell>
        <TableCell className="align-top max-w-[320px]">
          <div className="text-sm whitespace-pre-wrap break-words">{r.question}</div>
          {r.session_id && (
            <div className="text-[10px] text-muted-foreground mt-1 truncate">{sessionLabel(r.session_id)}</div>
          )}
        </TableCell>
        <TableCell className="align-top max-w-[520px]">
          {isOpen ? (
            <>
              <div className={PROSE} dangerouslySetInnerHTML={{ __html: mdToHtml(text) }} />
              {actions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {actions.map((a, i) => (
                    <a
                      key={`${a.url}-${i}`}
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center rounded-md border border-primary/40 text-primary px-2 py-0.5 text-xs hover:bg-primary/10 transition-colors"
                      title={a.url}
                    >
                      {a.label}
                    </a>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div
              className="text-sm text-foreground/80 whitespace-pre-wrap break-words line-clamp-2 cursor-pointer"
              onClick={() => toggle(r.id)}
            >
              {toPlain(text)}
            </div>
          )}
          <button onClick={() => toggle(r.id)} className="mt-1 text-xs text-primary hover:underline">
            {isOpen ? 'Réduire' : 'Déplier'}
          </button>
        </TableCell>
        <TableCell className="align-top">
          <div className="flex flex-col gap-1 items-start">
            {r.lead_proposed && (
              <Badge variant="secondary" className="whitespace-nowrap">
                📝 Formulaire proposé{r.lead_type ? ` · ${r.lead_type}` : ''}
              </Badge>
            )}
            {formFilledRowIds.has(r.id) && (
              <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white whitespace-nowrap">
                ✅ Formulaire rempli{r.lead_captured_at ? ` · ${fmt(r.lead_captured_at)}` : ''}
              </Badge>
            )}
            {r.lead_captured && !formFilledRowIds.has(r.id) && (
              <Badge variant="outline" className="text-emerald-500 border-emerald-500/40 whitespace-nowrap">
                ✓ Session convertie
              </Badge>
            )}
          </div>
        </TableCell>
      </TableRow>
    );
  };

  return (
    <AdminLayout title="Conversations chatbot" description={`${filtered.length} message(s) affiché(s)`}>
      <Tabs defaultValue="conversations" className="space-y-4">
        <TabsList>
          <TabsTrigger value="conversations">Conversations</TabsTrigger>
          <TabsTrigger value="stats">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="conversations" className="space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <Input
            placeholder="Rechercher dans les questions…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
          <Select value={sessionFilter} onValueChange={setSessionFilter}>
            <SelectTrigger className="w-[260px]">
              <SelectValue placeholder="Toutes les sessions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les sessions</SelectItem>
              {sessions.map((s) => (
                <SelectItem key={s} value={s}>
                  {sessionLabel(s)} · {sessionMeta.get(s)?.count ?? 0} msg
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant={groupBySession ? 'default' : 'outline'}
            size="sm"
            onClick={() => setGroupBySession((v) => !v)}
          >
            {groupBySession ? 'Vue liste' : 'Grouper par session'}
          </Button>
        </div>

        {isLoading ? (
          <p className="text-muted-foreground text-sm">Chargement…</p>
        ) : grouped ? (
          <div className="space-y-6">
            {grouped.map(([sid, rows]) => (
              <div key={sid} className="border rounded-lg overflow-hidden">
                <div className="px-4 py-2 bg-muted/40 flex items-center justify-between">
                  <span className="text-sm">{sessionLabel(sid)}</span>
                  <span className="text-xs text-muted-foreground">{rows.length} message(s)</span>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[160px]">Date</TableHead>
                      <TableHead>Question</TableHead>
                      <TableHead>Réponse</TableHead>
                      <TableHead className="w-[120px]">Lead</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>{rows.map(renderRow)}</TableBody>
                </Table>
              </div>
            ))}
            {grouped.length === 0 && <p className="text-muted-foreground text-sm">Aucune conversation.</p>}
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[160px]">Date</TableHead>
                  <TableHead>Question</TableHead>
                  <TableHead>Réponse</TableHead>
                  <TableHead className="w-[120px]">Lead</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">Aucune conversation.</TableCell></TableRow>
                ) : filtered.map(renderRow)}
              </TableBody>
            </Table>
          </div>
        )}
        </TabsContent>

        <TabsContent value="stats">
          <ChatbotStats rows={data} loading={isLoading} />
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
}
