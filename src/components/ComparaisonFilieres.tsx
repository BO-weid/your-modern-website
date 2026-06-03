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
    nom: "MPSI → MP",
    slug: "mpsi",
    url: "/formations/prepa-scientifique/mpsi",
    description: "Dominante mathématiques et physique théorique. En 2e année, la filière MP offre le choix entre option SI et option Informatique.",
    points: [
      "12h de mathématiques par semaine",
      "En 2e année : filière MP avec option SI ou option Informatique",
      "Accès à tous les concours : ENS, Polytechnique, Centrale, Mines-Ponts",
      "Idéale pour les profils attirés par l'abstraction"
    ]
  },
  {
    nom: "PCSI → PSI / PC",
    slug: "pcsi",
    url: "/formations/prepa-scientifique/pcsi",
    description: "Équilibre entre physique, chimie et sciences de l'ingénieur. En 2e année : option SI vers PSI/PSI* ou option Chimie vers PC/PC*.",
    points: [
      "Physique-Chimie renforcée (12h)",
      "2 options en 2e année : PSI (SI) ou PC (chimie)",
      "Accès aux mêmes grandes écoles : ENS, Polytechnique, Centrale, Mines-Ponts",
      "Approche expérimentale et concrète"
    ]
  }
];

const ComparaisonFilieres = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-muted/50 to-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            Choisir sa filière
          </span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
            MPSI → MP ou PCSI → PSI/PC : quelle filière choisir ?
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Les deux filières permettent d'intégrer les mêmes grandes écoles d'ingénieurs
            (Polytechnique, ENS, Centrale-Supélec, Mines-Ponts, etc.).
            La principale différence réside dans l'équilibre entre les matières.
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
          <div className="bg-background rounded-2xl shadow-lg overflow-hidden border border-border">
            <div className="grid grid-cols-3 bg-navy-deep text-white">
              <div className="px-6 py-4 font-semibold">Matière</div>
              <div className="px-6 py-4 font-semibold text-center">Scientifique</div>
              <div className="px-6 py-4 font-semibold text-center bg-white/5">PCSI → PSI/PC</div>
            </div>
            {matieres.map((m, i) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.nom}
                  className={`grid grid-cols-3 ${i % 2 === 0 ? "bg-muted/30" : "bg-background"} hover:bg-primary/5 transition-colors`}
                >
                  <div className="px-6 py-4 flex items-center gap-3">
                    <Icon className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium text-foreground">{m.nom}</span>
                  </div>
                  <div className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold min-w-[50px]">
                      {m.mpsi}
                    </span>
                  </div>
                  <div className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold min-w-[50px]">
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
              className="bg-background rounded-2xl shadow-lg overflow-hidden border border-border hover:shadow-xl transition-shadow"
            >
              <div className="bg-navy-deep px-6 py-5">
                <h3 className="text-2xl font-bold text-white">{f.nom}</h3>
              </div>
              <div className="p-6">
                <p className="text-muted-foreground mb-5">{f.description}</p>
                <ul className="space-y-3 mb-6">
                  {f.points.map((p, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <span className="mt-1 w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                      <span className="text-foreground text-sm">{p}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={f.url}
                  className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
                >
                  En savoir plus sur la filière {f.nom}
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
