import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, CheckCircle2, ArrowLeft, ArrowDown, GraduationCap, FlaskConical, TrendingUp, Users, Trophy, Star, Shield, Quote, User as UserIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { STUDENT_LEVEL_OPTIONS } from '@/lib/studentLevelOptions';
import { schoolYearLabel } from '@/lib/niveauActuel';
import { trackLead, trackViewContent } from '@/hooks/useMetaPixel';
import { useFeaturedTestimonials } from '@/hooks/useTestimonials';
import { getTestimonialPhoto } from '@/lib/testimonialPhotos';
// Navbar intentionally omitted for conversion-focused landing page
import { Footer } from '@/components/Footer';
import { PrepaTeamCarousel } from '@/components/landing/PrepaTeamCarousel';
import campusImage from '@/assets/mathematiques-tableau-vert.jpg';
import scientifiqueImage from '@/assets/campus-blackboard-2.jpg';
import ecgImage from '@/assets/campus-working-2.jpg';

// Meta Pixel est géré globalement via useMetaPixel hooks

// ─── PROGRAMS ───────────────────────────────────────────────────────────────────
type ProgramChoice = 'prepa-scientifique' | 'prepa-ecg' | 'both';

const PROGRAM_LABELS: Record<ProgramChoice, string> = {
  'prepa-scientifique': 'Prépa Scientifique (MPSI/PCSI)',
  'prepa-ecg': 'Prépa ECG',
  'both': 'Les deux programmes',
};

// ─── HIGHLIGHTS PER PROGRAM ─────────────────────────────────────────────────────
const HIGHLIGHTS: Record<ProgramChoice, string[]> = {
  'prepa-scientifique': [
    'Programme détaillé MPSI/PCSI et emploi du temps type',
    'Profil et parcours de chaque professeur',
    'Méthode pédagogique WeiD : effectifs réduits à 28',
    'Résultats aux concours et écoles intégrées',
  ],
  'prepa-ecg': [
    'Programme complet ECG et spécialités proposées',
    'Méthode WeiD appliquée à la filière économique',
    'Résultats HEC, ESSEC, ESCP et top écoles',
    'Le dispositif Khûbe pour les 5/2',
  ],
  'both': [
    'Programmes détaillés des deux filières (Scientifique + ECG)',
    'Emplois du temps types et organisation des cours',
    'Résultats complets aux concours (Ingénieurs + Commerce)',
    'Méthode pédagogique WeiD et suivi individuel',
  ],
};

// ─── STATS ──────────────────────────────────────────────────────────────────────
const STATS = [
  { value: '28', label: 'Élèves par classe', icon: Users },
  { value: '65%', label: 'Intégrés au top 5', icon: Trophy },
  { value: '100%', label: "D'étudiants inscrits sous un même nom", icon: Shield },
];

// ─── TESTIMONIAL FILTER ─────────────────────────────────────────────────────────
const FEATURED_TESTIMONIAL_NAMES = [
  { first: 'Adrien', last: 'Hajeri' },
  { first: 'Carla', last: 'Filippi' },
  { first: 'Benjamin', last: 'Mephon' },
];

// ─── UTM HELPER ─────────────────────────────────────────────────────────────────
const getUtmParams = () => {
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source') || 'meta',
    utm_medium: params.get('utm_medium') || 'paid',
    utm_campaign: params.get('utm_campaign') || 'weid-prepa',
    utm_content: params.get('utm_content') || null,
    fbclid: params.get('fbclid') || null,
  };
};

// ═══════════════════════════════════════════════════════════════════════════════════
// LANDING PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════════

const WeidPrepa = () => {
  const navigate = useNavigate();
  const formRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<ProgramChoice | null>(null);
  const [step, setStep] = useState<1 | 2>(1); // 1 = program + email, 2 = phone
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    email: '',
    lastName: '',
    phone: '',
    studentLevel: '',
  });

  // Real testimonials from DB
  const { data: allTestimonials } = useFeaturedTestimonials(true);
  const testimonials = FEATURED_TESTIMONIAL_NAMES
    .map(({ first, last }) =>
      allTestimonials?.find(
        (t) =>
          t.author_first_name?.trim().toLowerCase() === first.toLowerCase() &&
          t.author_last_name?.trim().toLowerCase() === last.toLowerCase()
      )
    )
    .filter(Boolean) as NonNullable<typeof allTestimonials>;

  // Track page view
  useEffect(() => {
    // Analytics event
    supabase.from('analytics_events').insert({
      event_type: 'landing_page_view',
      page_path: '/lp/weid-prepa',
      metadata: { slug: 'weid-prepa', ...getUtmParams() },
      referrer: document.referrer || null,
      user_agent: navigator.userAgent,
    }).then(() => {});

    // Meta Pixel ViewContent
    trackViewContent('WeiD Prépa', 'weid-prepa');
  }, []);

  // Floating CTA visibility
  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = heroRef.current?.offsetHeight || 600;
      setShowFloatingCta(window.scrollY > heroHeight * 0.8);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const selectProgram = (program: ProgramChoice) => {
    setSelectedProgram(program);
  };

  // ─── FORM HANDLERS ──────────────────────────────────────────────────────────
  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.email.trim()) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({ title: 'Email invalide', description: 'Veuillez entrer une adresse email valide.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const utm = getUtmParams();
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', formData.email.toLowerCase().trim())
        .single();

      let contactId: string;
      if (existingContact) {
        contactId = existingContact.id;
        await supabase.from('contacts').update({
          first_name: formData.firstName.trim(),
          utm_source: utm.utm_source || undefined,
          utm_medium: utm.utm_medium || undefined,
          utm_campaign: utm.utm_campaign || undefined,
          utm_content: utm.utm_content || undefined,
          fbclid: utm.fbclid || undefined,
        }).eq('id', contactId);
      } else {
        const { data: newContact } = await supabase.from('contacts').insert({
          first_name: formData.firstName.trim(),
          last_name: '',
          email: formData.email.toLowerCase().trim(),
          source: 'brochure',
          status: 'new',
          utm_source: utm.utm_source || null,
          utm_medium: utm.utm_medium || null,
          utm_campaign: utm.utm_campaign || null,
          utm_content: utm.utm_content || null,
          fbclid: utm.fbclid || null,
          first_interaction_at: new Date().toISOString(),
        }).select('id').single();
        contactId = newContact?.id || '';
      }

      // Create partial interaction for the selected program(s)
      if (contactId && selectedProgram) {
        const programs = selectedProgram === 'both'
          ? ['prepa-scientifique', 'prepa-ecg']
          : [selectedProgram];

        for (const prog of programs) {
          await supabase.from('interactions').insert({
            contact_id: contactId,
            interaction_type: 'brochure',
            program: prog,
            form_source: 'landing_page_weid-prepa',
            utm_source: utm.utm_source || null,
            utm_medium: utm.utm_medium || null,
            utm_campaign: utm.utm_campaign || null,
            utm_content: utm.utm_content || null,
            fbclid: utm.fbclid || null,
          });
        }
      }

      setStep(2);
    } catch (err) {
      console.error('Error saving partial lead:', err);
      setStep(2);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.lastName.trim() || !formData.phone.trim()) return;
    if (!formData.studentLevel) {
      toast({ title: 'Niveau requis', description: "Indiquez le niveau d'études de l'élève.", variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    try {
      const utm = getUtmParams();
      const programs = selectedProgram === 'both'
        ? ['prepa-scientifique', 'prepa-ecg']
        : [selectedProgram!];

      // Send brochure(s)
      for (const prog of programs) {
        await supabase.functions.invoke('send-brochure', {
          body: {
            first_name: formData.firstName.trim(),
            last_name: formData.lastName.trim(),
            email: formData.email.toLowerCase().trim(),
            phone: formData.phone.trim(),
            program: prog,
            // Niveau déclaré → interactions.student_level ET contacts.classe (badge CRM).
            student_level: formData.studentLevel,
            classe: formData.studentLevel,
            form_source: 'landing_page_weid-prepa',
            landing_page_slug: 'weid-prepa',
            utm_source: utm.utm_source,
            utm_medium: utm.utm_medium,
            utm_campaign: utm.utm_campaign,
            utm_content: utm.utm_content,
            fbclid: utm.fbclid,
          },
        });
      }

      // Track conversion
      trackLead({
        programName: PROGRAM_LABELS[selectedProgram!],
        landingPageSlug: 'weid-prepa',
      });

      navigate('/lp/weid-prepa/merci');
    } catch (error: any) {
      console.error('Error sending brochure:', error);
      // Fallback: redirect anyway since partial lead saved
      navigate('/lp/weid-prepa/merci');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── RENDER ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      {/* ─── HERO ──────────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={campusImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
        </div>

        <div className="container mx-auto px-6 py-20 relative z-10">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-medium rounded-full mb-6">
                Rentrée 2026 — Places limitées
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground leading-tight mb-6">
                Intégrez les meilleures écoles<br />
                <span className="text-primary">avec WeiD Prépa</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-2xl">
                Prépa scientifique (MPSI/PCSI) et prépa ECG en effectifs réduits de 28 élèves.
                Un accompagnement sur-mesure pour maximiser vos chances aux concours.
              </p>
              <Button
                size="lg"
                className="rounded-full text-base px-8 py-6"
                onClick={scrollToForm}
              >
                Recevoir le programme détaillé
                <ArrowDown className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── STATS ─────────────────────────────────────────────────────── */}
      <section className="py-16 bg-section-light-bg border-y border-border">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {STATS.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <stat.icon className="w-8 h-8 mx-auto text-primary mb-3" />
                <div className="text-3xl font-bold text-navy-deep">{stat.value}</div>
                <div className="text-sm text-navy-deep/70 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PROGRAM CARDS ─────────────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-navy-deep">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-sm uppercase tracking-[0.2em] text-white/60 font-medium">Un temps d'avance</span>
            <h2 className="text-3xl md:text-5xl font-serif font-semibold text-white mt-4 mb-4">
              Deux <span className="text-primary">filières</span> d'excellence
            </h2>
            <p className="text-lg text-white/70 max-w-2xl mx-auto">
              Que vous visiez les grandes écoles d'ingénieurs ou de commerce,
              WeiD vous accompagne avec la même exigence et le même soin.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* MPSI/PCSI Card */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="group relative"
            >
              <div className="bg-section-light-bg rounded-3xl h-full flex flex-col overflow-hidden shadow-lg hover-lift">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={scientifiqueImage}
                    alt="WeiD Prépa Scientifique"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-section-light-bg to-transparent" />
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground">
                      28 max.
                    </span>
                  </div>
                </div>
                <div className="p-8 flex flex-col flex-1">
                  <p className="text-primary text-sm font-medium mb-2">MPSI · PCSI → MP, PSI, PC</p>
                  <h3 className="text-2xl font-serif font-semibold text-navy-deep mb-4">
                    WeiD Prépa Scientifique
                  </h3>
                  <ul className="space-y-2 mb-6 flex-1">
                    <li className="flex items-start gap-2 text-sm text-navy-deep/70">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Effectifs réduits à 28 étudiants</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-navy-deep/70">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Colles quasi-quotidiennes</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-navy-deep/70">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Polytechnique, Centrale, Mines, ENS</span>
                    </li>
                  </ul>
                  <Button
                    size="lg"
                    className="w-full rounded-full text-base shadow-md"
                    onClick={() => { setSelectedProgram('prepa-scientifique'); scrollToForm(); }}
                  >
                    Recevoir la brochure
                    <ArrowDown className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* ECG Card */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="group relative"
            >
              <div className="bg-section-light-bg rounded-3xl h-full flex flex-col overflow-hidden shadow-lg hover-lift">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={ecgImage}
                    alt="WeiD Prépa ECG"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-section-light-bg to-transparent" />
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground">
                      35% Top 3
                    </span>
                  </div>
                </div>
                <div className="p-8 flex flex-col flex-1">
                  <p className="text-primary text-sm font-medium mb-2">Classes Préparatoires Économiques</p>
                  <h3 className="text-2xl font-serif font-semibold text-navy-deep mb-4">
                    WeiD Prépa ECG
                  </h3>
                  <ul className="space-y-2 mb-6 flex-1">
                    <li className="flex items-start gap-2 text-sm text-navy-deep/70">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Effectifs réduits à 28 étudiants</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-navy-deep/70">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>Dispositif Khûbe pour les 5/2</span>
                    </li>
                    <li className="flex items-start gap-2 text-sm text-navy-deep/70">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>HEC, ESSEC, ESCP, EM Lyon, EDHEC</span>
                    </li>
                  </ul>
                  <Button
                    size="lg"
                    className="w-full rounded-full text-base shadow-md"
                    onClick={() => { setSelectedProgram('prepa-ecg'); scrollToForm(); }}
                  >
                    Recevoir la brochure
                    <ArrowDown className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Both CTA */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-8"
          >
            <Button
              size="lg"
              className="rounded-full"
              onClick={() => { setSelectedProgram('both'); scrollToForm(); }}
            >
              <GraduationCap className="w-5 h-5 mr-2" />
              Recevoir les deux brochures
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ─── MÉTHODE WEID ──────────────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-sm uppercase tracking-[0.2em] text-primary font-medium">Réagir et agir</span>
            <h2 className="text-3xl md:text-5xl font-serif font-semibold text-navy-deep mt-4 mb-4">
              La méthode <span className="text-primary">WeiD</span>
            </h2>
            <p className="text-lg text-navy-deep/70 max-w-2xl mx-auto">
              Une exigence ancienne, défendue avec une méthode nouvelle.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Trophy,
                title: 'Concourir pour grandir',
                description: "La prépa, bastion de l'exigence. Des professeurs qui ne confondent pas émulation et humiliation, et qui savent rendre clair ce qui peut sembler complexe.",
              },
              {
                icon: Users,
                title: 'Classes bien faites, non bien pleines',
                description: '28 élèves maximum par classe. Un suivi individualisé impossible ailleurs, des colles quasi-quotidiennes, une attention réelle portée à chaque étudiant.',
              },
              {
                icon: Shield,
                title: "Le privé défendant l'esprit du service public",
                description: "WeiD Prépa est la seule prépa privée hors contrat à n'avoir jamais eu qu'un seul nom et aucun candidat non déclaré au concours pour fausser les résultats. Une transparence totale.",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="bg-white border border-border/40 rounded-2xl p-8 text-center shadow-md hover-lift"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-navy-deep mb-3">{item.title}</h3>
                <p className="text-sm text-navy-deep/70 leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ÉQUIPE PÉDAGOGIQUE ───────────────────────────────────────── */}
      <PrepaTeamCarousel />

      {/* ─── TESTIMONIALS ──────────────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-navy-deep">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-sm uppercase tracking-[0.2em] text-white/60 font-medium">Témoignages</span>
            <h2 className="text-3xl md:text-5xl font-serif font-semibold text-white mt-4">
              Ils ont intégré <span className="text-primary">grâce à WeiD</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t, i) => {
              const fullName = `${t.author_first_name} ${t.author_last_name}`;
              const photo = t.photo_url?.startsWith('http')
                ? t.photo_url
                : getTestimonialPhoto(t.author_first_name, t.author_last_name);
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-section-light-bg rounded-2xl p-6 flex flex-col shadow-lg hover-lift"
                >
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-primary/40 mb-2" />
                  <p className="text-sm text-navy-deep/80 leading-relaxed mb-4 italic line-clamp-6">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center gap-3 mt-auto">
                    {photo ? (
                      <img
                        src={photo}
                        alt={fullName}
                        className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                        <UserIcon className="w-6 h-6 text-primary" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-navy-deep">{fullName}</p>
                      {t.school_integrated && (
                        <p className="text-xs text-primary font-medium">{t.school_integrated}</p>
                      )}
                      {t.role && (
                        <p className="text-xs text-navy-deep/60">{t.role}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── FORM SECTION ──────────────────────────────────────────────── */}
      <section id="formulaire" ref={formRef} className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="max-w-lg mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-xl">
                {/* Progress */}
                <div className="flex items-center gap-2 mb-6">
                  <div className={`w-2 h-2 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
                  <div className={`flex-1 h-0.5 ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
                  <div className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
                  <span className="text-xs text-muted-foreground ml-2">
                    Étape {step} sur 2
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {/* STEP 1: Program + Name + Email */}
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                    >
                      <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-1">
                        Recevez le programme détaillé
                      </h3>
                      <p className="text-sm text-muted-foreground mb-5">
                        Sélectionnez votre filière et recevez la brochure directement par email.
                      </p>

                      {/* Program selector */}
                      <div className="space-y-2 mb-5">
                        <Label className="text-sm font-medium">Filière souhaitée</Label>
                        <div className="grid grid-cols-1 gap-2">
                          {([
                            { value: 'prepa-scientifique' as ProgramChoice, icon: FlaskConical, label: 'Prépa Scientifique', sub: 'MPSI / PCSI', color: 'text-blue-600' },
                            { value: 'prepa-ecg' as ProgramChoice, icon: TrendingUp, label: 'Prépa ECG', sub: 'Économique et Commerciale', color: 'text-amber-600' },
                            { value: 'both' as ProgramChoice, icon: GraduationCap, label: 'Les deux programmes', sub: 'Scientifique + ECG', color: 'text-primary' },
                          ]).map(({ value, icon: Icon, label, sub, color }) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => selectProgram(value)}
                              className={`w-full flex items-center gap-3 p-3 border rounded-xl transition-all text-left ${
                                selectedProgram === value
                                  ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                                  : 'border-border hover:border-primary/40 hover:bg-primary/5'
                              }`}
                            >
                              <Icon className={`w-5 h-5 ${color} flex-shrink-0`} />
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm text-foreground">{label}</p>
                                <p className="text-xs text-muted-foreground">{sub}</p>
                              </div>
                              {selectedProgram === value && (
                                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Highlights (show when program selected) */}
                      {selectedProgram && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="bg-muted/40 border border-border rounded-xl p-4 mb-5"
                        >
                          <p className="text-xs uppercase tracking-wide font-semibold text-muted-foreground mb-2">
                            Ce que vous recevrez
                          </p>
                          <ul className="space-y-1.5">
                            {HIGHLIGHTS[selectedProgram].map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                                <CheckCircle2 className="w-3.5 h-3.5 text-primary mt-0.5 flex-shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}

                      <form onSubmit={handleStep1} className="space-y-4">
                        <div>
                          <Label htmlFor="lp-firstName" className="text-sm font-medium">Prénom</Label>
                          <Input
                            id="lp-firstName"
                            value={formData.firstName}
                            onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                            placeholder="Votre prénom"
                            required
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lp-email" className="text-sm font-medium">Email</Label>
                          <Input
                            id="lp-email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            placeholder="votre@email.com"
                            required
                            className="mt-1"
                          />
                        </div>
                        <Button
                          type="submit"
                          size="lg"
                          className="w-full rounded-full text-base"
                          disabled={isLoading || !selectedProgram}
                        >
                          {isLoading ? 'Chargement…' : 'Continuer'}
                          {!isLoading && <ChevronRight className="w-4 h-4 ml-1" />}
                        </Button>
                        {!selectedProgram && (
                          <p className="text-xs text-center text-muted-foreground">
                            Sélectionnez une filière ci-dessus pour continuer
                          </p>
                        )}
                      </form>
                    </motion.div>
                  )}

                  {/* STEP 2: Phone */}
                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                    >
                      <h3 className="text-xl font-serif font-bold text-foreground mb-1">
                        Dernière étape — presque fini !
                      </h3>
                      <p className="text-sm text-muted-foreground mb-6">
                        Plus qu'une info pour recevoir votre brochure.
                      </p>

                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                          <Label htmlFor="lp-lastName" className="text-sm font-medium">Nom</Label>
                          <Input
                            id="lp-lastName"
                            value={formData.lastName}
                            onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                            placeholder="Votre nom"
                            required
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lp-phone" className="text-sm font-medium">Téléphone</Label>
                          <Input
                            id="lp-phone"
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                            placeholder="06 12 34 56 78"
                            required
                            className="mt-1"
                          />
                          <p className="text-xs text-muted-foreground mt-1.5">
                            Un conseiller pédagogique vous appellera pour répondre à vos questions
                          </p>
                        </div>
                        <div>
                          <Label htmlFor="lp-level" className="text-sm font-medium">Niveau d'études de l'élève en {schoolYearLabel()}</Label>
                          <Select
                            value={formData.studentLevel}
                            onValueChange={(value) => setFormData(prev => ({ ...prev, studentLevel: value }))}
                          >
                            <SelectTrigger id="lp-level" className="mt-1">
                              <SelectValue placeholder="Sélectionnez le niveau" />
                            </SelectTrigger>
                            <SelectContent>
                              {STUDENT_LEVEL_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <Button type="submit" size="lg" className="w-full rounded-full text-base" disabled={isLoading}>
                          {isLoading ? 'Envoi en cours…' : 'Recevoir le programme →'}
                          {!isLoading && <ChevronRight className="w-4 h-4 ml-1" />}
                        </Button>
                      </form>

                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mt-4 mx-auto transition-colors"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        Modifier mes informations
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Legal */}
                <p className="text-[10px] text-muted-foreground mt-5 leading-relaxed text-center">
                  En soumettant ce formulaire, vous acceptez de recevoir des informations de WeiD.{' '}
                  <a href="/politique-confidentialite" className="underline hover:text-foreground">
                    Politique de confidentialité
                  </a>
                </p>
              </div>

              {/* Scarcity */}
              <p className="text-xs text-center text-muted-foreground mt-4 italic">
                Rentrée 2026 — Classes limitées à 28 étudiants. Inscriptions ouvertes.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── JPO BANNER ────────────────────────────────────────────────── */}
      <section className="py-16 bg-primary/5 border-t border-border">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-4">
            Découvrez WeiD en personne
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Venez visiter notre campus, rencontrer nos professeurs et assister à un cours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="outline" size="lg" className="rounded-full" asChild>
              <a href="/portes-ouvertes">Journées Portes Ouvertes</a>
            </Button>
            <Button variant="outline" size="lg" className="rounded-full" asChild>
              <a href="/assister-cours">Assister à un cours</a>
            </Button>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ────────────────────────────────────────────────────── */}
      <Footer />

      {/* ─── FLOATING CTA ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {showFloatingCta && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <Button
              size="lg"
              className="text-base px-8 py-5 rounded-full shadow-2xl ring-1 ring-primary/20"
              onClick={scrollToForm}
            >
              <ArrowDown className="w-4 h-4 mr-2 animate-bounce" />
              Recevoir le programme
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WeidPrepa;
