import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, FlaskConical, Calculator, Cog, Globe, PenTool } from "lucide-react";

const matieres = [
  { nom: "Mathématiques", mpsi: "12h", pcsi: "10h", icon: Calculator },
  { nom: "Physique", mpsi: "6h", pcsi: "8h", icon: FlaskConical },
  { nom: "Chimie", mpsi: "2h", pcsi: "4h", icon: FlaskConical },
  { nom: "Sciences de l'Ingénieur", mpsi: "2h", pcsi: "4h", icon: Cog },
  { nom: "Informatique", mpsi: "2h", pcsi: "2h", icon: BookOpen },
  { nom: "Français-Philosophie", mpsi: "2h", pcsi: "2h", icon: PenTool },
  { nom: "Langues vivantes", mpsi: "2h", pcsi: "2h", icon: Globe },
];

const filieres = [
  {
    nom: "MPSI / MP",
    slug: "mpsi",
    url: "/formations/prepa-scientifique/mpsi",
    couleur: "from-blue-600 to-blue-800",
    couleurBadge: "bg-blue-100 text-blue-800",
    couleurBorder: "border-blue-200",
    description: "Dominante mathématiques et physique théorique. Idéale pour les profils attirés par l'abstraction et le raisonnement.",
    points: [
      "12h de mathématiques par semaine",
      "Physique théorique approfondie",
      "Accès aux ENS, Polytechnique, Mines-Ponts",
      "Double compétence maths-physique"
    ]
  },
  {
    nom: "PCSI / PSI",
    slug: "pcsi",
    url: "/formations/prepa-scientifique/pcsi",
    couleur: "from-emerald-600 to-emerald-800",
    couleurBadge: "bg-emerald-100 text-emerald-800",
    couleurBorder: "border-emerald-200",
    description: "Équilibre entre physique, chimie et sciences de l'ingénieur. Parfaite pour les profils expérimentaux et polyvalents.",
    points: [
      "Physique-Chimie renforcée (12h)",
      "Sciences de l'Ingénieur intégrées",
      "Accès Centrale, Mines, Arts et Métiers",
      "Approche expérimentale et concrète"
    ]
  }
];

const ComparaisonFilieres = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1 bg-weid-blue/10 text-weid-blue rounded-full text-sm font-medium mb-4">
            Choisir sa filière
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            MPSI/MP ou PCSI/PSI : quelle filière choisir ?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Deux parcours d'excellence, deux approches complémentaires.
            Comparez les volumes horaires et les spécificités de chaque filière.
          </p>
        </motion.div>

        {/* Tableau comparatif des horaires */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="max-w-4xl mx-auto mb-16"
        >
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
            <div className="grid grid-cols-3 bg-gray-900 text-white">
              <div className="px-6 py-4 font-semibold">Matière</div>
              <div className="px-6 py-4 font-semibold text-center bg-blue-900/30">MPSI/MP</div>
              <div className="px-6 py-4 font-semibold text-center bg-emerald-900/30">PCSI/PSI</div>
            </div>
            {matieres.map((m, i) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.nom}
                  className={`grid grid-cols-3 ${i % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-blue-50/50 transition-colors`}
                >
                  <div className="px-6 py-4 flex items-center gap-3">
                    <Icon className="w-5 h-5 text-gray-400" />
                    <span className="font-medium text-gray-700">{m.nom}</span>
                  </div>
                  <div className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold min-w-[50px]">
                      {m.mpsi}
                    </span>
                  </div>
                  <div className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-sm font-semibold min-w-[50px]">
                      {m.pcsi}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Cards des filières */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {filieres.map((f, i) => (
            <motion.div
              key={f.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden border ${f.couleurBorder} hover:shadow-xl transition-shadow`}
            >
              <div className={`bg-gradient-to-r ${f.couleur} px-6 py-5`}>
                <h3 className="text-2xl font-bold text-white">{f.nom}</h3>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-5">{f.description}</p>
                <ul className="space-y-3 mb-6">
                  {f.points.map((p, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <span className={`mt-1 w-2 h-2 rounded-full ${f.slug === "mpsi" ? "bg-blue-500" : "bg-emerald-500"} flex-shrink-0`} />
                      <span className="text-gray-700 text-sm">{p}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={f.url}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r ${f.couleur} text-white font-medium hover:opacity-90 transition-opacity`}
                >
                  Découvrir la filière
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ComparaisonFilieres;
