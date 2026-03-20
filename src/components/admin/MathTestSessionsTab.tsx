import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Clock, MapPin, Users, CheckCircle2, XCircle, Copy, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { normalizeProgram } from '@/types/mathTest';
import { useMathTestReponses, useMathTestConfig, computeMathScore } from '@/hooks/useMathTest';

// ─── Inscription row with score ────────────────────────────────────────
const InscriptionRow = ({ inscription }: { inscription: any }) => {
  const { data: reponses } = useMathTestReponses(inscription.candidature_id);
  const normalizedProgram = normalizeProgram(inscription.program);
  const { data: config } = useMathTestConfig(normalizedProgram);

  let scoreLabel: string | null = null;
  let scorePercent = 0;

  if (inscription.candidature_id && reponses && reponses.length > 0 && config && config.some((c: any) => c.reponse_correcte)) {
    const score = computeMathScore(config, reponses, normalizedProgram);
    scoreLabel = `${score.score_total.toFixed(1)} / ${score.score_max.toFixed(0)}`;
    scorePercent = score.score_max > 0 ? Math.round((score.score_total / score.score_max) * 100) : 0;
  }

  const programLabels: Record<string, string> = {
    'prepa-ecg': 'ECG',
    'prepa-mpsi': 'MPSI',
    'WeiD Prépa ECG': 'ECG',
    'WeiD Prépa MPSI/MP2I': 'MPSI',
  };

  return (
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-[hsl(220,20%,16%)] transition-colors">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {inscription.first_name} {inscription.last_name}
        </p>
        <p className="text-xs text-muted-foreground truncate">{inscription.email}</p>
      </div>
      <Badge variant="outline" className="text-xs shrink-0">
        {programLabels[inscription.program] || programLabels[normalizedProgram] || inscription.program}
      </Badge>
      {inscription.test_effectue ? (
        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs shrink-0">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Effectué
        </Badge>
      ) : (
        <Badge variant="secondary" className="text-xs shrink-0">Inscrit</Badge>
      )}
      <div className="w-32 text-right shrink-0">
        {scoreLabel ? (
          <div className="flex items-center justify-end gap-2">
            <div className="w-16 h-1.5 rounded-full bg-[hsl(220,20%,22%)] overflow-hidden">
              <div
                className={`h-full rounded-full ${scorePercent >= 70 ? 'bg-emerald-500' : scorePercent >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${scorePercent}%` }}
              />
            </div>
            <span className="text-xs font-mono text-foreground">{scoreLabel}</span>
          </div>
        ) : inscription.score_total != null ? (
          <span className="text-xs font-mono text-foreground">
            {inscription.score_total} / {inscription.score_max || '?'}
          </span>
        ) : inscription.test_effectue ? (
          <span className="text-xs text-amber-400">Barème manquant</span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </div>
    </div>
  );
};

// ─── Main component ────────────────────────────────────────────────────
export const MathTestSessionsTab = () => {
  const queryClient = useQueryClient();

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['admin-math-test-sessions'],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_sessions')
        .select('*')
        .order('date_session', { ascending: false }) as any);
      if (error) throw error;
      return data as Array<{
        id: string;
        date_session: string;
        duree_minutes: number;
        lieu: string;
        is_active: boolean;
        max_participants: number | null;
        notes: string | null;
      }>;
    },
  });

  const { data: allInscriptions } = useQuery({
    queryKey: ['admin-math-test-inscriptions'],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_inscriptions')
        .select('*')
        .order('created_at', { ascending: false }) as any);
      if (error) throw error;
      return data as any[];
    },
  });

  const copyLink = () => {
    const url = `${window.location.origin}/test-maths`;
    navigator.clipboard.writeText(url);
    toast.success('Lien copié dans le presse-papier');
  };

  const isPast = (date: string) => new Date(date) < new Date();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Link bar */}
      <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
        <CardContent className="py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-foreground">Lien d'inscription (à envoyer aux candidats)</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {window.location.origin}/test-maths
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={copyLink}>
              <Copy className="h-4 w-4 mr-1" /> Copier
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href="/test-maths" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-1" /> Ouvrir
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sessions */}
      {sessions?.map((session) => {
        const inscriptions = allInscriptions?.filter(i => i.session_id === session.id) || [];
        const ecg = inscriptions.filter(i => normalizeProgram(i.program) === 'prepa-ecg');
        const mpsi = inscriptions.filter(i => normalizeProgram(i.program) === 'prepa-mpsi');
        const past = isPast(session.date_session);

        return (
          <Card key={session.id} className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
            <CardContent className="p-0">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(220,20%,20%)]">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-primary" />
                  <div>
                    <h3 className="font-medium text-foreground text-sm">
                      {format(new Date(session.date_session), "EEEE d MMMM yyyy", { locale: fr })}
                      <span className="text-muted-foreground ml-2">
                        à {format(new Date(session.date_session), "HH'h'mm", { locale: fr })}
                      </span>
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {session.duree_minutes} min</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {session.lieu}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {past ? (
                    <Badge variant="secondary" className="text-xs">Passée</Badge>
                  ) : (
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">À venir</Badge>
                  )}
                  <Badge variant="outline" className="text-xs">
                    <Users className="h-3 w-3 mr-1" /> {inscriptions.length} inscrit{inscriptions.length > 1 ? 's' : ''}
                  </Badge>
                </div>
              </div>

              {/* Inscriptions */}
              {inscriptions.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                  Aucun inscrit pour cette session
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {/* ECG group */}
                  {ecg.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground px-4 py-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
                        ECG ({ecg.length})
                      </p>
                      {ecg.map(i => <InscriptionRow key={i.id} inscription={i} />)}
                    </div>
                  )}
                  {/* MPSI group */}
                  {mpsi.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground px-4 py-1 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400 inline-block" />
                        MPSI ({mpsi.length})
                      </p>
                      {mpsi.map(i => <InscriptionRow key={i.id} inscription={i} />)}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
