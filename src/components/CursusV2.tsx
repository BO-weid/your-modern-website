import { useState, useRef, useEffect, KeyboardEvent } from 'react';

type Course = string | { text: string; note?: string };

type Year = {
  num: string;
  label: string;
  title: string;
  description: string;
  management: Course[];
  humanites: Course[];
  valorisation: Course[];
  managementCount: string;
  humanitesCount: string;
  valorisationCount: string;
  stage?: { icon: string; title: string; desc: string };
};

const years: Year[] = [
  {
    num: '01',
    label: 'PREMIÈRE ANNÉE',
    title: 'Édifier',
    description:
      "Poser les fondations académiques et personnelles. Comprendre l'entreprise, maîtriser les bases analytiques, organiser sa double vie passion/études.",
    managementCount: '3 cours',
    humanitesCount: '6 cours',
    valorisationCount: '6 modules',
    management: [
      "L'entreprise : comprendre son fonctionnement",
      'Fondamentaux de la comptabilité générale',
      'Data modelization (Excel)',
    ],
    humanites: [
      'Global issues & geopolitics (English)',
      'Géopolitique et géostratégie',
      'Microéconomie',
      'Macroéconomie',
      'Philosophie & littérature I',
      'Option à choisir : Mathématiques appliquées, Mathématiques approfondies, ou Sciences économiques et managériales approfondies',
    ],
    valorisation: [
      "Méthodes de travail et d'organisation",
      'Ateliers en séminaire',
      'Académie : Création de contenu',
      'Certification OrthographiQ',
      'Mentorat avec un étudiant HEC',
      'Aide à la recherche de sponsors',
    ],
  },
  {
    num: '02',
    label: 'DEUXIÈME ANNÉE',
    title: 'Élever',
    description:
      "Approfondir et s'ouvrir à l'international. Stratégie, marketing, IA, prise de parole : tu montes en compétence sur tous les fronts.",
    managementCount: '4 cours',
    humanitesCount: '5 cours',
    valorisationCount: '4 modules',
    management: [
      'Gestion de projet',
      "Stratégie d'entreprise & modèles innovants",
      'Comptabilité analytique',
      'Stratégie marketing et création de valeur',
    ],
    humanites: [
      'Global issues & geopolitics II (English)',
      'Géopolitique et business international',
      'Macroéconomie II',
      'Philosophie & littérature II',
      'Option à choisir : Mathématiques appliquées II, Mathématiques approfondies II, ou Sciences économiques et managériales approfondies II',
    ],
    valorisation: [
      "Concevoir un produit avec l'IA",
      'Ateliers en séminaire',
      'Académie : Écriture créative',
      'Prise de parole en public',
    ],
    stage: { icon: '📍', title: 'STAGE', desc: '2 mois en entreprise (à effectuer en année 1 ou 2)' },
  },
  {
    num: '03',
    label: 'TROISIÈME ANNÉE',
    title: 'Consolider',
    description:
      "Te spécialiser et te professionnaliser. Finance, marketing science, data, product management. Tu prépares aussi les concours d'écoles.",
    managementCount: '6 cours',
    humanitesCount: '4 cours',
    valorisationCount: '5 modules',
    management: [
      "Finance d'entreprise et analyse financière",
      'Communication de marque et différenciation',
      'Marketing science',
      'Droit des contrats / sociétés',
      'Data et analyse de données',
      'Product management',
    ],
    humanites: [
      'Macroéconomie III : enjeux contemporains',
      'Éthique, sens et décision managériale',
      'Build his (her) career in business (English)',
      { text: 'Option à choisir : Mathématiques appliquées', note: 'plus de volume horaire', suffix: ', Mathématiques approfondies, ou Sciences économiques et managériales approfondies' } as any,
    ],
    valorisation: [
      'Ateliers en séminaire',
      "Intégrer l'IA dans ses pratiques métier",
      'Académie : Gestion de budget personnel',
      'Préparation au TOEFL',
      'Préparation au TAGE MAGE (optionnel)',
    ],
    stage: { icon: '📍', title: 'STAGE', desc: '4 mois en entreprise' },
  },
  {
    num: '04',
    label: 'QUATRIÈME ANNÉE',
    title: 'Se projeter',
    description:
      'Préparer la suite. Tu choisis ta voie : Master en Grande École, international, vie active. Tu construis ton dossier et passes tes entretiens.',
    managementCount: '5 cours',
    humanitesCount: '3 cours',
    valorisationCount: '4 modules',
    management: [
      'Résolution de problèmes en entreprise',
      'Outils de gestion et pilotage de la performance',
      'Marketing stratégique',
      'Gestion du personnel',
      'Data et analyse de données',
    ],
    humanites: [
      'Statistiques',
      'Philosophie & sens en entreprise',
      'Build his career in business II',
    ],
    valorisation: [
      "Dossier professionnel et rapport d'activité",
      'Ateliers en séminaire',
      'Stratégies spécifiques et évaluations nationales',
      'Préparation aux entretiens Master',
    ],
    stage: { icon: '💼', title: 'EXPÉRIENCE PRO', desc: '6 mois en entreprise' },
  },
];

// Year 3 humanités: complete with the rest of the option text rendered after the note
years[2].humanites[3] = {
  text: 'Option à choisir : Mathématiques appliquées',
  note: 'plus de volume horaire',
};
// Append two remaining options on a second part
(years[2].humanites as Course[]).splice(3, 1, {
  text: 'Option à choisir : Mathématiques appliquées',
  note: 'plus de volume horaire — ou Mathématiques approfondies, ou Sciences économiques et managériales approfondies',
});

const stats = [
  { big: '4', lab: 'Années' },
  { big: '180', lab: 'Crédits ECTS' },
  { big: '3', lab: 'Piliers' },
  { big: '12 mois', lab: 'De terrain' },
];

const styles = `
.cursus-v2{background:#0d2138;border-radius:20px;padding:64px 40px;font-family:'Inter',system-ui,sans-serif;color:#fff}
.cursus-v2 .head{text-align:center;margin-bottom:40px}
.cursus-v2 .eyebrow{font-size:11px;letter-spacing:3px;color:#e67e22;text-transform:uppercase;font-weight:700;margin-bottom:12px}
.cursus-v2 h2{font-size:42px;font-weight:300;letter-spacing:-1px;line-height:1.1;margin:0;font-family:'Playfair Display',serif;color:#fff}
.cursus-v2 h2 b{font-weight:700;font-style:italic;color:#e67e22}
.cursus-v2 .sub{color:#a8b8c8;font-size:16px;margin-top:16px;max-width:640px;margin-left:auto;margin-right:auto}
.cursus-v2 .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:48px}
.cursus-v2 .stat{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:24px 20px;text-align:center}
.cursus-v2 .stat .big{font-size:36px;font-weight:700;color:#e67e22;line-height:1;margin-bottom:6px}
.cursus-v2 .stat .lab{font-size:12px;color:#a8b8c8;text-transform:uppercase;letter-spacing:1px}
.cursus-v2 .tabs{display:flex;justify-content:center;gap:8px;margin-bottom:32px;flex-wrap:wrap}
.cursus-v2 .tab{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#a8b8c8;padding:12px 22px;border-radius:30px;cursor:pointer;font-size:14px;font-weight:600;transition:all .2s;min-height:44px;font-family:inherit}
.cursus-v2 .tab:hover{background:rgba(255,255,255,.08);color:#fff}
.cursus-v2 .tab.active{background:#e67e22;border-color:#e67e22;color:#fff}
.cursus-v2 .yblock{animation:cursusv2fade .3s ease}
@keyframes cursusv2fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.cursus-v2 .yhead{background:linear-gradient(135deg,#1a2f4a 0%,#0d2138 100%);border:1px solid rgba(230,126,34,.2);border-radius:16px;padding:28px 32px;margin-bottom:16px;display:grid;grid-template-columns:auto 1fr;gap:24px;align-items:center}
.cursus-v2 .yhead .num{font-size:56px;font-weight:700;color:#e67e22;line-height:1;letter-spacing:-2px}
.cursus-v2 .yhead .et{font-size:11px;letter-spacing:3px;color:#a8b8c8;text-transform:uppercase;font-weight:600;margin-bottom:4px}
.cursus-v2 .yhead h3{font-size:28px;font-weight:600;letter-spacing:-.5px;margin:0 0 8px;font-family:'Playfair Display',serif;color:#fff}
.cursus-v2 .yhead p{font-size:14px;color:#a8b8c8;line-height:1.5;margin:0}
.cursus-v2 .pillars{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:16px}
.cursus-v2 .pillar{background:#fff;border-radius:16px;padding:24px;color:#0d2138}
.cursus-v2 .ph{display:flex;align-items:center;gap:10px;margin-bottom:16px;padding-bottom:12px;border-bottom:2px solid #f0f0f0}
.cursus-v2 .ph .ic{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px;flex-shrink:0}
.cursus-v2 .mg .ph .ic{background:#0d2138}
.cursus-v2 .hu .ph .ic{background:#3c5a78}
.cursus-v2 .va .ph .ic{background:#e67e22}
.cursus-v2 .ph h4{font-size:15px;font-weight:700;letter-spacing:.3px;color:#0d2138;margin:0;font-family:inherit}
.cursus-v2 .ph .ct{margin-left:auto;font-size:11px;color:#94a3b8;font-weight:600;background:#f8fafc;padding:4px 10px;border-radius:12px}
.cursus-v2 .pillar ul{list-style:none;margin:0;padding:0}
.cursus-v2 .pillar li{padding:10px 0;display:flex;align-items:center;gap:12px;border-bottom:1px solid #f5f5f5}
.cursus-v2 .pillar li:last-child{border:none}
.cursus-v2 .pillar li:first-child{padding-top:0}
.cursus-v2 .pillar li .dot{width:6px;height:6px;background:#e67e22;border-radius:50%;flex-shrink:0}
.cursus-v2 .pillar li .t{font-size:14px;color:#1a2138;line-height:1.4;font-weight:500;letter-spacing:-.1px}
.cursus-v2 .pillar li .t em{color:#94a3b8;font-style:italic;font-weight:400;font-size:12.5px;margin-left:4px}
.cursus-v2 .stage{background:linear-gradient(135deg,rgba(230,126,34,.18),rgba(230,126,34,.06));border:1px dashed rgba(230,126,34,.4);border-radius:14px;padding:18px 24px;display:flex;align-items:center;gap:16px}
.cursus-v2 .stage .sic{width:44px;height:44px;background:#e67e22;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0}
.cursus-v2 .stage .t{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#e67e22;font-weight:700}
.cursus-v2 .stage .d{font-size:15px;font-weight:600;margin-top:2px;color:#fff}
@media(max-width:780px){.cursus-v2{padding:40px 20px}.cursus-v2 .stats{grid-template-columns:repeat(2,1fr)}.cursus-v2 .pillars{grid-template-columns:1fr}.cursus-v2 .yhead{grid-template-columns:1fr;text-align:center}.cursus-v2 h2{font-size:32px}}
`;

const renderCourse = (c: Course) => {
  if (typeof c === 'string') return c;
  return (
    <>
      {c.text}
      {c.note && <em> ({c.note})</em>}
    </>
  );
};

const courseKey = (c: Course) => (typeof c === 'string' ? c : c.text);

export const CursusV2 = () => {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const id = 'cursus-v2-styles';
    const existing = document.getElementById(id);
    if (existing) existing.remove();
    const tag = document.createElement('style');
    tag.id = id;
    tag.innerHTML = styles;
    document.head.appendChild(tag);
  }, []);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight') {
      const next = (active + 1) % years.length;
      setActive(next);
      tabsRef.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      const prev = (active - 1 + years.length) % years.length;
      setActive(prev);
      tabsRef.current[prev]?.focus();
    }
  };

  const y = years[active];

  return (
    <div className="cursus-v2">
      <div className="head">
        <div className="eyebrow">Le cursus</div>
        <h2>
          Le <b>détail du cursus</b>
        </h2>
        <p className="sub">
          4 années, 180 crédits ECTS, 3 piliers fondamentaux et 12 mois de terrain pour construire ton avenir.
        </p>
      </div>

      <div className="stats">
        {stats.map((s) => (
          <div className="stat" key={s.lab}>
            <div className="big">{s.big}</div>
            <div className="lab">{s.lab}</div>
          </div>
        ))}
      </div>

      <div className="tabs" role="tablist" aria-label="Années du cursus">
        {years.map((yr, i) => (
          <button
            key={yr.num}
            ref={(el) => (tabsRef.current[i] = el)}
            role="tab"
            aria-selected={active === i}
            aria-controls={`cursus-v2-panel-${i}`}
            id={`cursus-v2-tab-${i}`}
            tabIndex={active === i ? 0 : -1}
            className={`tab${active === i ? ' active' : ''}`}
            onClick={() => setActive(i)}
            onKeyDown={onKey}
          >
            Année {i + 1} · {yr.title}
          </button>
        ))}
      </div>

      <div
        className="yblock"
        key={y.num}
        role="tabpanel"
        id={`cursus-v2-panel-${active}`}
        aria-labelledby={`cursus-v2-tab-${active}`}
      >
        <div className="yhead">
          <div className="num">{y.num}</div>
          <div>
            <div className="et">{y.label}</div>
            <h3>{y.title}</h3>
            <p>{y.description}</p>
          </div>
        </div>

        <div className="pillars">
          <div className="pillar mg">
            <div className="ph">
              <div className="ic">M</div>
              <h4>Management</h4>
              <span className="ct">{y.managementCount}</span>
            </div>
            <ul>
              {y.management.map((c) => (
                <li key={courseKey(c)}>
                  <span className="dot" />
                  <span className="t">{renderCourse(c)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pillar hu">
            <div className="ph">
              <div className="ic">H</div>
              <h4>Humanités</h4>
              <span className="ct">{y.humanitesCount}</span>
            </div>
            <ul>
              {y.humanites.map((c) => (
                <li key={courseKey(c)}>
                  <span className="dot" />
                  <span className="t">{renderCourse(c)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pillar va">
            <div className="ph">
              <div className="ic">V</div>
              <h4>Valorisation</h4>
              <span className="ct">{y.valorisationCount}</span>
            </div>
            <ul>
              {y.valorisation.map((c) => (
                <li key={courseKey(c)}>
                  <span className="dot" />
                  <span className="t">{renderCourse(c)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {y.stage && (
          <div className="stage">
            <div className="sic" aria-hidden>{y.stage.icon}</div>
            <div>
              <div className="t">{y.stage.title}</div>
              <div className="d">{y.stage.desc}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CursusV2;
