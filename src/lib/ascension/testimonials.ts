import { useEffect, useState } from "react";

/*
  ====================================================================
  DONNÉES : TÉMOIGNAGES (anciens WeiD) — branchés sur le Supabase WeiD
  --------------------------------------------------------------------
  Même source que weid.education/temoignages : la table `testimonials`
  (status = 'active'). Ascension lit les MÊMES témoignages → ils restent
  synchronisés avec le site WeiD, sans ressaisie.

  Même stratégie que `studentResults.ts` (cartes khûbe) :
   - pas de @supabase/supabase-js ni react-query : un simple `fetch` REST ;
   - rendu INSTANTANÉ via un instantané statique (FALLBACK), puis
     rafraîchissement silencieux avec le live. Réseau KO → on garde le filet.

  On ne ramène que les voix demandées (Bénédicte, juin 2026) :
   - ÉTUDIANTS  : category = 'student',  program = 'prepa-ecg', hors profs
   - PARENTS    : category = 'parent',   program = 'prepa-ecg'
  (Les avis « sur les professeurs » et le programme Talents sont exclus.)
  ====================================================================
*/

export interface Testimonial {
  id: string;
  name: string;
  quote: string;
  detail: string | null; // école intégrée / rôle (ex. « ESSEC », « Parent d'élève »)
  photo_url: string | null;
}

const WEID_ORIGIN = "https://weid.education";

/** Résout une photo (chemin relatif au site WeiD) en URL absolue affichable. */
function resolvePhoto(path: string | null): string | null {
  if (!path) return null;
  return path.startsWith("http") ? path : `${WEID_ORIGIN}${path}`;
}

// ---- Accès Supabase (REST PostgREST, clé anon publique — déjà exposée sur weid.education) ----
const SUPABASE_URL = "https://wvzpjqdhsriwyhzizind.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw";

const SELECT =
  "id,author_first_name,author_last_name,photo_url,quote,role,school_integrated,year,category,program,professor_id,featured,sort_order";

export interface WeidTestimonials {
  students: Testimonial[];
  parents: Testimonial[];
}

function rowToTestimonial(r: Record<string, unknown>): Testimonial {
  const first = String(r.author_first_name ?? "").trim();
  const last = String(r.author_last_name ?? "").trim();
  return {
    id: String(r.id),
    name: [first, last].filter(Boolean).join(" "),
    quote: String(r.quote ?? ""),
    detail:
      (r.school_integrated as string | null) ||
      (r.role as string | null) ||
      null,
    photo_url: resolvePhoto((r.photo_url as string | null) ?? null),
  };
}

/** Va chercher les témoignages (live) sur le Supabase WeiD et les répartit. */
export async function fetchWeidTestimonials(): Promise<WeidTestimonials> {
  const url =
    `${SUPABASE_URL}/rest/v1/testimonials?select=${encodeURIComponent(SELECT)}` +
    `&status=eq.active&order=sort_order.asc,created_at.desc`;

  const res = await fetch(url, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);

  const rows = (await res.json()) as Array<Record<string, unknown>>;
  const isPrepa = (r: Record<string, unknown>) => r.program === "prepa-ecg";

  const students = rows
    .filter((r) => r.category === "student" && isPrepa(r) && !r.professor_id)
    .map(rowToTestimonial);
  const parents = rows
    .filter((r) => r.category === "parent" && isPrepa(r))
    .map(rowToTestimonial);

  return { students, parents };
}

/*
  Instantané statique = filet de sécurité + premier rendu instantané.
  Citations VERBATIM d'anciens WeiD (reprises de weid.education/temoignages).
*/
export const TESTIMONIALS_FALLBACK: WeidTestimonials = {
  students: [
    {
      id: "carla-filippi",
      name: "Carla Filippi",
      quote:
        "Nous avons été accompagné de A à Z, de la préparation des écrits aux oraux, le tout avec un suivi psychologique essentiel.",
      detail: "ESCP",
      photo_url: null,
    },
    {
      id: "adrien-hajeri",
      name: "Adrien Hajeri",
      quote:
        "L'excellente ambiance au sein des classes, ainsi que l'attention particulière que l'équipe éducative porte envers les étudiants.",
      detail: "HEC",
      photo_url: null,
    },
  ],
  parents: [
    {
      id: "christophe-simond",
      name: "Christophe Simond",
      quote:
        "Une présence permanente de l'encadrement avec une réelle écoute des étudiants et une prise en compte de leurs remarques.",
      detail: "Parent d'élève (ESSEC)",
      photo_url: null,
    },
  ],
};

/**
 * Renvoie les témoignages à afficher : instantané statique au premier rendu,
 * puis rafraîchissement silencieux depuis le Supabase WeiD (live).
 */
export function useWeidTestimonials(): WeidTestimonials {
  const [data, setData] = useState<WeidTestimonials>(TESTIMONIALS_FALLBACK);

  useEffect(() => {
    let alive = true;
    fetchWeidTestimonials()
      .then((live) => {
        if (alive && (live.students.length || live.parents.length)) {
          setData(live);
        }
      })
      .catch(() => {
        /* réseau indisponible → on garde l'instantané statique */
      });
    return () => {
      alive = false;
    };
  }, []);

  return data;
}
