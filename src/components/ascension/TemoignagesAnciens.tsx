import { Section, SectionHeading } from "@/components/ascension/ui";
import { useWeidTestimonials, type Testimonial } from "@/lib/ascension/testimonials";

/*
  ====================================================================
  TÉMOIGNAGES DES ANCIENS WeiD — section réutilisable (hub « Qu'est-ce
  qu'Ascension ? »). Mêmes témoignages que weid.education, tirés en LIVE
  (cf. lib/ascension/testimonials.ts), rendus dans la charte Ascension.

  Trois temps (consigne Bénédicte) : vidéos → étudiants → parents.
  IA invisible, titres SANS point final, orange sur fond navy / orange-deep
  sur fond crème.
  ====================================================================
*/

// Vidéos : mêmes vidéos YouTube que la page WeiD, restreintes aux profils
// ECG/khûbe (la vidéo MPSI, prépa scientifique, est hors sujet ici).
const VIDEOS = [
  {
    id: "paloma",
    youtubeId: "WoyWC9HX4Yg",
    title: "Témoignage de Paloma — étudiante en prépa ECG",
    name: "Paloma",
    subtitle: "Étudiante en prépa ECG",
  },
  {
    id: "jaime",
    youtubeId: "V1s82RpT_PQ",
    params: "?start=991",
    title: "Témoignage de Jaimé — intégré ESSEC après sa khûbe",
    name: "Jaimé",
    subtitle: "Intégré à l'ESSEC après sa khûbe",
  },
];

/** Avatar : photo si dispo, sinon initiales dans une pastille. */
function Avatar({ name, photo }: { name: string; photo: string | null }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("");
  if (photo) {
    return (
      <img
        src={photo}
        alt={name}
        className="h-12 w-12 flex-none rounded-full object-cover ring-2 ring-orange/30"
      />
    );
  }
  return (
    <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-orange/15 font-display text-sm text-orange-deep">
      {initials}
    </span>
  );
}

/* Carte témoignage sur fond CRÈME. */
function CardCream({ t }: { t: Testimonial }) {
  return (
    <figure className="flex flex-col rounded-2xl border border-navy/10 bg-white/60 p-6 shadow-sm">
      <span aria-hidden="true" className="font-display text-4xl leading-none text-orange/40">
        &ldquo;
      </span>
      <blockquote className="-mt-3 text-sm leading-relaxed text-navy/80">
        {t.quote}
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-navy/10 pt-4">
        <Avatar name={t.name} photo={t.photo_url} />
        <span>
          <span className="block text-sm font-semibold text-navy">{t.name}</span>
          {t.detail && (
            <span className="block text-xs text-orange-deep">{t.detail}</span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

/* Carte témoignage sur fond NAVY. */
function CardNavy({ t }: { t: Testimonial }) {
  return (
    <figure className="flex flex-col rounded-2xl border border-cream/15 bg-cream/[0.04] p-6">
      <span aria-hidden="true" className="font-display text-4xl leading-none text-orange-light/40">
        &ldquo;
      </span>
      <blockquote className="-mt-3 text-sm leading-relaxed text-cream/85">
        {t.quote}
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-cream/10 pt-4">
        <Avatar name={t.name} photo={t.photo_url} />
        <span>
          <span className="block text-sm font-semibold text-cream">{t.name}</span>
          {t.detail && (
            <span className="block text-xs text-orange-light">{t.detail}</span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}

export function TemoignagesAnciens() {
  const { students, parents } = useWeidTestimonials();

  return (
    <>
      {/* ---------- VIDÉOS (crème) ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          align="center"
          eyebrow="Ils témoignent"
          title="Nos étudiants racontent"
          subtitle="Ascension reprend la méthode, les contenus et l'équipe de la prépa WeiD. Voici la voix de ceux qui sont passés par là."
        />
        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
          {VIDEOS.map((v) => (
            <div key={v.id}>
              <div className="relative aspect-video overflow-hidden rounded-2xl shadow-lg ring-1 ring-navy/10">
                <iframe
                  src={`https://www.youtube.com/embed/${v.youtubeId}${v.params || ""}`}
                  title={v.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full"
                />
              </div>
              <p className="mt-3 font-semibold text-navy">{v.name}</p>
              <p className="text-sm text-orange-deep">{v.subtitle}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- ÉTUDIANTS (navy) ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Témoignages d'étudiants"
          title="Ils ont intégré les meilleures écoles"
        />
        {students.length > 0 && (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {students.map((t) => (
              <CardNavy key={t.id} t={t} />
            ))}
          </div>
        )}
      </Section>

      {/* ---------- PARENTS (crème) ---------- */}
      {parents.length > 0 && (
        <Section tone="cream">
          <SectionHeading
            tone="cream"
            eyebrow="Témoignages de parents"
            title="Leur confiance, notre engagement"
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {parents.map((t) => (
              <CardCream key={t.id} t={t} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
