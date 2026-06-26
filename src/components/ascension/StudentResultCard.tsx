import { resolvePhoto, type StudentResult } from "@/lib/ascension/studentResults";

/*
  Carte de résultat khûbe, charte Ascension. La carte est BLANCHE et porte sa
  propre couleur de texte (text-navy) → elle fonctionne aussi bien sur une
  Section crème que navy (cf. /notre-offre/resultats, section « Nos khûbes »
  passée en marine).
  Données = la table `student_results` du Supabase WeiD (cf. lib/studentResults).
  Affiche : visage (ou initiales), école intégrée, « avant → après WeiD », puis
  les progressions matière par matière (écart de note 2ᵉ année → khûbe).
*/

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function StudentResultCard({ student }: { student: StudentResult }) {
  const photo = resolvePhoto(student.photo_url);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-6 text-navy shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange/30 hover:shadow-lg">
      {/* En-tête : visage + nom + école intégrée */}
      <header className="flex items-center gap-4">
        {photo ? (
          <img
            src={photo}
            alt={student.student_name}
            loading="lazy"
            className="h-14 w-14 flex-none rounded-full object-cover object-top ring-1 ring-navy/10"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-orange/15 font-display text-lg font-semibold text-orange-deep"
          >
            {initials(student.student_name)}
          </span>
        )}
        <div className="min-w-0">
          <h3 className="text-lg leading-tight">{student.student_name}</h3>
          <p className="mt-0.5 text-sm text-navy/60">
            <span className="font-semibold text-orange-deep">
              {student.school_integrated}
            </span>{" "}
            · khûbe {student.year}
          </p>
        </div>
      </header>

      {/* Avant → après (quand on connaît le point de départ) */}
      {student.before_description && (
        <div className="mt-4 rounded-xl bg-navy/[0.04] p-3">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-navy/45">
            Avant
          </p>
          <p className="mt-0.5 text-sm text-navy/70">
            {student.before_description}
          </p>
          <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-orange-deep">
            Après WeiD
          </p>
          <p className="mt-0.5 text-sm font-semibold text-navy">
            {student.school_integrated}
          </p>
        </div>
      )}

      {/* Progressions matière par matière */}
      {student.grades.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {student.grades.slice(0, 6).map((grade) => (
            <li
              key={grade.subject}
              className="flex items-center justify-between gap-3 rounded-lg bg-navy/[0.03] px-3 py-1.5 text-sm"
            >
              <span className="min-w-0 truncate text-navy/70">
                {grade.subject}
              </span>
              <span className="flex-none font-bold tabular-nums text-orange-deep">
                {grade.is_progression
                  ? `${grade.value} pts`
                  : `${grade.value}/20`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
