import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProfessorLayout from '@/components/professor/ProfessorLayout';
import { useProfessorCandidatureById } from '@/hooks/useProfessorCandidatures';
import { useProfessorCheck } from '@/hooks/useProfessorCheck';
import { useReviewsByCandidature, useMyReview, useUpsertReview, type Verdict } from '@/hooks/useProfessorReviews';
import { MathTestTab } from '@/components/math-test/MathTestTab';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Loader2,
  ArrowLeft,
  FileText,
  Download,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  User,
  MessageSquare,
  Save,
} from 'lucide-react';

const PROGRAM_LABELS: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa Scientifique',
  'school-talents': 'School Talents',
};

const VERDICT_DISPLAY: Record<string, { label: string; icon: typeof CheckCircle2; color: string; bgColor: string }> = {
  favorable: { label: 'Favorable', icon: CheckCircle2, color: 'text-green-600', bgColor: 'bg-green-500/10' },
  reserve: { label: 'Réservé', icon: MinusCircle, color: 'text-yellow-600', bgColor: 'bg-yellow-500/10' },
  defavorable: { label: 'Défavorable', icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-500/10' },
};

const getDocumentUrl = async (path: string) => {
  const { data } = await supabase.storage
    .from('candidatures-documents')
    .createSignedUrl(path, 3600);
  return data?.signedUrl;
};

const openDocument = async (path: string) => {
  const url = await getDocumentUrl(path);
  if (url) window.open(url, '_blank');
  else toast.error('Impossible d\'ouvrir le document');
};

const ProfessorCandidatureDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { professorId } = useProfessorCheck();
  const { data: candidature, isLoading } = useProfessorCandidatureById(id);
  const { data: reviews, isLoading: reviewsLoading } = useReviewsByCandidature(id);
  const { data: myReview } = useMyReview(professorId, id);
  const upsertReview = useUpsertReview();

  const [verdict, setVerdict] = useState<Verdict | ''>('');
  const [comment, setComment] = useState('');
  const [formInitialized, setFormInitialized] = useState(false);

  // Initialize form with existing review
  if (myReview && !formInitialized) {
    setVerdict(myReview.verdict);
    setComment(myReview.comment ?? '');
    setFormInitialized(true);
  }

  const handleSubmitReview = async () => {
    if (!professorId || !id || !verdict) {
      toast.error('Veuillez sélectionner un avis');
      return;
    }
    try {
      await upsertReview.mutateAsync({
        professorId,
        candidatureId: id,
        verdict: verdict as Verdict,
        comment: comment || null,
      });
      toast.success(myReview ? 'Avis mis à jour' : 'Avis enregistré');
    } catch {
      toast.error('Erreur lors de l\'enregistrement de l\'avis');
    }
  };

  if (isLoading) {
    return (
      <ProfessorLayout title="Candidature" description="Chargement...">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </ProfessorLayout>
    );
  }

  if (!candidature) {
    return (
      <ProfessorLayout title="Candidature introuvable">
        <div className="text-center py-20">
          <p className="text-muted-foreground mb-4">Cette candidature n'existe pas ou n'est pas accessible.</p>
          <Button asChild variant="outline">
            <Link to="/professeur">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux candidatures
            </Link>
          </Button>
        </div>
      </ProfessorLayout>
    );
  }

  return (
    <ProfessorLayout
      title={`Candidature — ${candidature.contact?.first_name ?? 'Anonyme'}`}
      description={PROGRAM_LABELS[candidature.program] ?? candidature.program}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back button */}
        <Button variant="ghost" size="sm" asChild>
          <Link to="/professeur">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux candidatures
          </Link>
        </Button>

        {/* Profil anonymisé */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Profil du candidat
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Prénom</p>
                <p className="font-medium text-foreground">{candidature.contact?.first_name ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Programme</p>
                <Badge variant="outline">{PROGRAM_LABELS[candidature.program] ?? candidature.program}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Niveau</p>
                <p className="text-foreground">{candidature.niveau ?? '—'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Profil</p>
                <p className="text-foreground">{candidature.profil_type ?? '—'}</p>
              </div>
              {candidature.majeures && candidature.majeures.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Majeures</p>
                  <div className="flex flex-wrap gap-1">
                    {candidature.majeures.map(m => (
                      <Badge key={m} variant="secondary" className="text-xs">{m}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {candidature.specialites && candidature.specialites.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Spécialités</p>
                  <div className="flex flex-wrap gap-1">
                    {candidature.specialites.map(s => (
                      <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Documents */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Bulletins */}
            {candidature.bulletins_urls && candidature.bulletins_urls.length > 0 && (
              <div>
                <p className="text-sm font-medium text-foreground mb-2">Bulletins scolaires</p>
                <div className="flex flex-wrap gap-2">
                  {candidature.bulletins_urls.map((url, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      onClick={() => openDocument(url)}
                      className="border-[hsl(220,20%,25%)]"
                    >
                      <Download className="h-3.5 w-3.5 mr-1.5" />
                      Bulletin {i + 1}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Copies bac */}
            {candidature.copies_bac_urls && candidature.copies_bac_urls.length > 0 && (
              <div>
                <p className="text-sm font-medium text-foreground mb-2">Copies du bac</p>
                <div className="flex flex-wrap gap-2">
                  {candidature.copies_bac_urls.map((url, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      onClick={() => openDocument(url)}
                      className="border-[hsl(220,20%,25%)]"
                    >
                      <Download className="h-3.5 w-3.5 mr-1.5" />
                      Copie {i + 1}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* CV */}
            {candidature.cv_url && (
              <div>
                <p className="text-sm font-medium text-foreground mb-2">CV</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openDocument(candidature.cv_url!)}
                  className="border-[hsl(220,20%,25%)]"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Ouvrir le CV
                </Button>
              </div>
            )}

            {/* Lettre de motivation */}
            {candidature.lettre_motivation_url && (
              <div>
                <p className="text-sm font-medium text-foreground mb-2">Lettre de motivation</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openDocument(candidature.lettre_motivation_url!)}
                  className="border-[hsl(220,20%,25%)]"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Ouvrir la lettre
                </Button>
              </div>
            )}

            {!candidature.bulletins_urls?.length && !candidature.copies_bac_urls?.length && !candidature.cv_url && !candidature.lettre_motivation_url && (
              <p className="text-muted-foreground text-sm">Aucun document fourni</p>
            )}
          </CardContent>
        </Card>

        {/* Test de maths */}
        {(candidature.test_maths_date || candidature.test_maths_passed !== null) && (
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Test de mathématiques
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-4">
                {candidature.test_maths_passed === true ? (
                  <Badge className="bg-green-500/10 text-green-600 border-0">
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                    Réussi
                  </Badge>
                ) : candidature.test_maths_passed === false ? (
                  <Badge className="bg-red-500/10 text-red-600 border-0">
                    <XCircle className="h-3.5 w-3.5 mr-1" />
                    Non réussi
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-500/10 text-yellow-600 border-0">
                    <Clock className="h-3.5 w-3.5 mr-1" />
                    En attente
                  </Badge>
                )}
                {candidature.test_maths_date && (
                  <span className="text-sm text-muted-foreground">
                    Passé le {new Date(candidature.test_maths_date).toLocaleDateString('fr-FR')}
                  </span>
                )}
              </div>
              {/* Résultats détaillés */}
              <MathTestTab candidatureId={candidature.id} program={candidature.program} />
            </CardContent>
          </Card>
        )}

        {/* Motivation */}
        {(candidature.motivation || candidature.motivation_weid) && (
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Motivation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {candidature.motivation && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Motivation générale</p>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{candidature.motivation}</p>
                </div>
              )}
              {candidature.motivation_weid && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pourquoi WeiD ?</p>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{candidature.motivation_weid}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Separator className="bg-[hsl(220,20%,20%)]" />

        {/* Mon avis */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              {myReview ? 'Modifier mon avis' : 'Donner mon avis'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Label>Avis *</Label>
              <RadioGroup
                value={verdict}
                onValueChange={(v) => setVerdict(v as Verdict)}
                className="flex flex-col sm:flex-row gap-3"
              >
                {(['favorable', 'reserve', 'defavorable'] as Verdict[]).map(v => {
                  const info = VERDICT_DISPLAY[v];
                  return (
                    <label
                      key={v}
                      htmlFor={`verdict-${v}`}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        verdict === v
                          ? `${info.bgColor} border-current ${info.color}`
                          : 'border-[hsl(220,20%,25%)] hover:bg-[hsl(220,20%,16%)]'
                      }`}
                    >
                      <RadioGroupItem id={`verdict-${v}`} value={v} />
                      <info.icon className={`h-4 w-4 ${info.color}`} />
                      <span className="text-sm font-medium">{info.label}</span>
                    </label>
                  );
                })}
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="comment">Commentaire (optionnel)</Label>
              <Textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Votre avis détaillé sur cette candidature..."
                rows={4}
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
              />
            </div>

            <Button
              onClick={handleSubmitReview}
              disabled={!verdict || upsertReview.isPending}
              className="w-full sm:w-auto"
            >
              {upsertReview.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {myReview ? 'Mettre à jour mon avis' : 'Enregistrer mon avis'}
            </Button>
          </CardContent>
        </Card>

        {/* Avis des autres professeurs */}
        {reviews && reviews.length > 0 && (
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader>
              <CardTitle className="text-base">
                Avis des professeurs ({reviews.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reviews.map((review) => {
                  const info = VERDICT_DISPLAY[review.verdict];
                  const isMe = review.professor_id === professorId;
                  return (
                    <div
                      key={review.id}
                      className={`p-4 rounded-lg border ${
                        isMe ? 'border-primary/30 bg-primary/5' : 'border-[hsl(220,20%,22%)]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-foreground">
                            {review.professor?.name ?? 'Professeur'}
                          </span>
                          {review.professor?.subject && (
                            <span className="text-xs text-muted-foreground">
                              · {review.professor.subject}
                            </span>
                          )}
                          {isMe && (
                            <Badge variant="outline" className="text-xs">Vous</Badge>
                          )}
                        </div>
                        {info && (
                          <Badge className={`${info.bgColor} ${info.color} border-0 text-xs`}>
                            <info.icon className="h-3 w-3 mr-1" />
                            {info.label}
                          </Badge>
                        )}
                      </div>
                      {review.comment && (
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {review.comment}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(review.updated_at).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ProfessorLayout>
  );
};

export default ProfessorCandidatureDetail;
