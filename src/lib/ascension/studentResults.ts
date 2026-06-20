import { useEffect, useState } from "react";

/*
  ====================================================================
  DONNÉES : RÉSULTATS ÉTUDIANTS (khûbe) — branchées sur le Supabase WeiD
  --------------------------------------------------------------------
  Source de vérité = la table `student_results` (+ `student_result_grades`)
  du projet Supabase de la prépa WeiD principale. Ascension lit les MÊMES
  données : les résultats restent synchronisés avec le site WeiD, sans
  ressaisie. La clé `anon` est publique (déjà exposée côté navigateur sur
  weid.education) → aucun secret ici.

  STRATÉGIE (site vitrine, sans dépendance lourde) :
   - on n'ajoute NI @supabase/supabase-js NI react-query : un simple `fetch`
     sur l'API REST (PostgREST) suffit, l'embed `student_result_grades(...)`
     ramène les notes en une requête ;
   - la page s'affiche INSTANTANÉMENT grâce à un instantané statique
     (`KHUBE_RESULTS_FALLBACK`), puis se rafraîchit en silence avec le live.
     Si le réseau échoue, on garde l'instantané → jamais d'écran vide.

  Les PHOTOS des étudiants sont hébergées sur weid.education
  (`/images/students/...`) → on préfixe l'origine pour les afficher ici.
  ====================================================================
*/

export interface StudentGrade {
  subject: string;
  value: string;
  is_progression: boolean;
}

export interface StudentResult {
  id: string;
  student_name: string;
  photo_url: string | null;
  year: string;
  school_integrated: string;
  before_description: string | null;
  detail: string | null;
  grades: StudentGrade[];
}

const WEID_ORIGIN = "https://weid.education";

/** Résout le chemin de photo (relatif au site WeiD) en URL absolue affichable. */
export function resolvePhoto(path: string | null): string | null {
  if (!path) return null;
  return path.startsWith("http") ? path : `${WEID_ORIGIN}${path}`;
}

// ---- Accès Supabase (REST PostgREST, clé anon publique) ----
const SUPABASE_URL = "https://wvzpjqdhsriwyhzizind.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2enBqcWRoc3Jpd3loeml6aW5kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5NTYyODIsImV4cCI6MjA4MTUzMjI4Mn0.Q-SdSIbcjUZpaBNMVlpCRh8hvqN-k6am5Q3_L20GHZw";

const SELECT =
  "id,student_name,photo_url,year,student_type,school_integrated,before_description,detail,featured,sort_order,student_result_grades(id,subject,value,is_progression,sort_order)";

/** Va chercher les vraies cartes khûbe (live) sur le Supabase WeiD. */
export async function fetchKhubeResults(): Promise<StudentResult[]> {
  const url =
    `${SUPABASE_URL}/rest/v1/student_results?select=${encodeURIComponent(SELECT)}` +
    `&student_type=eq.khube&status=eq.active&order=sort_order.asc`;

  const res = await fetch(url, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);

  const rows = (await res.json()) as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: String(r.id),
    student_name: String(r.student_name),
    photo_url: (r.photo_url as string | null) ?? null,
    year: String(r.year),
    school_integrated: String(r.school_integrated),
    before_description: (r.before_description as string | null) ?? null,
    detail: (r.detail as string | null) ?? null,
    grades: ((r.student_result_grades as Array<Record<string, unknown>>) ?? [])
      .slice()
      .sort(
        (a, b) =>
          Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0),
      )
      .map((g) => ({
        subject: String(g.subject),
        value: String(g.value),
        is_progression: Boolean(g.is_progression),
      })),
  }));
}

// ---- Ordre éditorial (identique au site WeiD) ----
const KHUBE_ORDER = [
  "lazare",
  "jeanne",
  "jaime",
  "yanis",
  "lili",
  "benjamin",
  "fouad",
  "louis",
];

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

/** Réordonne par mot-clé du nom (tri stable) — les non listés passent après. */
export function orderKhubes(list: StudentResult[]): StudentResult[] {
  const rank = (name: string) => {
    const n = normalize(name);
    const i = KHUBE_ORDER.findIndex((k) => n.includes(k));
    return i === -1 ? KHUBE_ORDER.length : i;
  };
  return [...list].sort((a, b) => rank(a.student_name) - rank(b.student_name));
}

/*
  Instantané statique = filet de sécurité + premier rendu instantané.
  Copie fidèle des enregistrements `featured` du Supabase WeiD (juin 2026).
*/
export const KHUBE_RESULTS_FALLBACK: StudentResult[] = [
  {
    id: "lazare-hochet-raab",
    student_name: "Lazare Hochet-Raab",
    photo_url: "/images/students/lazare-hochet-raab.png",
    year: "2025",
    school_integrated: "ESSEC",
    before_description: "Admis à Grenoble EM en 2024",
    detail: null,
    grades: [
      { subject: "Dissertation L&P", value: "+9,5", is_progression: true },
      { subject: "HGG ESCP", value: "+8", is_progression: true },
      { subject: "Maths 2 Appli ESSEC", value: "+7,9", is_progression: true },
      { subject: "HGG ESSEC", value: "+7", is_progression: true },
      { subject: "Maths Appli ESSEC", value: "+5,6", is_progression: true },
      { subject: "Synthèse", value: "+4", is_progression: true },
    ],
  },
  {
    id: "jeanne-fevrier",
    student_name: "Jeanne Février",
    photo_url: null,
    year: "2024",
    school_integrated: "ESSEC",
    before_description: "Admissible SKEMA l'année précédente",
    detail: null,
    grades: [
      { subject: "LVA", value: "+6,4", is_progression: true },
      { subject: "ESH ESCP", value: "+4", is_progression: true },
      { subject: "Maths Appli ESSEC", value: "+3,6", is_progression: true },
      { subject: "ESH HEC", value: "+3", is_progression: true },
    ],
  },
  {
    id: "jaime-da-costa-carneiro",
    student_name: "Jaimé Da Costa Carneiro",
    photo_url: null,
    year: "2025",
    school_integrated: "ESSEC",
    before_description: null,
    detail: null,
    grades: [
      { subject: "Maths I appli", value: "+12,3", is_progression: true },
      { subject: "HGG ESSEC", value: "+9", is_progression: true },
      { subject: "Maths II appli", value: "+7,3", is_progression: true },
      { subject: "Dissertation ESSEC", value: "+6", is_progression: true },
      { subject: "LVB", value: "+5,3", is_progression: true },
    ],
  },
  {
    id: "yanis-sebai",
    student_name: "Yanis Sebai",
    photo_url: null,
    year: "2025",
    school_integrated: "ESSEC",
    before_description: null,
    detail: null,
    grades: [
      { subject: "LVA", value: "+7,7", is_progression: true },
      { subject: "Maths II appro", value: "+7,3", is_progression: true },
      { subject: "Maths I appro", value: "+6", is_progression: true },
      { subject: "Synthèse", value: "+5", is_progression: true },
    ],
  },
  {
    id: "lili-rose-boudrie",
    student_name: "Lili-Rose Boudrie",
    photo_url: null,
    year: "2025",
    school_integrated: "ESSEC",
    before_description: null,
    detail: null,
    grades: [
      { subject: "Maths I appro", value: "+9,3", is_progression: true },
      { subject: "ESH", value: "+7", is_progression: true },
    ],
  },
  {
    id: "benjamin-mephon",
    student_name: "Benjamin Mephon",
    photo_url: "/images/students/benjamin-mephon.png",
    year: "2024",
    school_integrated: "ESSEC",
    before_description: "Admissible SKEMA",
    detail: null,
    grades: [
      { subject: "LVA", value: "+7,3", is_progression: true },
      { subject: "Dissertation L&P", value: "+7", is_progression: true },
      { subject: "Maths Appli ESSEC", value: "+5,3", is_progression: true },
      { subject: "Maths Appli EDHEC", value: "+3,9", is_progression: true },
    ],
  },
];

/**
 * Renvoie les cartes khûbe à afficher : instantané statique au premier rendu,
 * puis rafraîchissement silencieux depuis le Supabase WeiD (live).
 */
export function useKhubeResults(limit = 6): StudentResult[] {
  const [data, setData] = useState<StudentResult[]>(() =>
    orderKhubes(KHUBE_RESULTS_FALLBACK).slice(0, limit),
  );

  useEffect(() => {
    let alive = true;
    fetchKhubeResults()
      .then((live) => {
        if (alive && live.length) setData(orderKhubes(live).slice(0, limit));
      })
      .catch(() => {
        /* réseau indisponible → on garde l'instantané statique */
      });
    return () => {
      alive = false;
    };
  }, [limit]);

  return data;
}
