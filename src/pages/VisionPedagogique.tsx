import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { Quote, Users, ShieldCheck, Sparkles, BookOpen, Heart, Target, CheckCircle } from "lucide-react";
import campusStudy from "@/assets/weid-students-group.jpg";
import campusWorking from "@/assets/campus-working-1.jpg";
import campusWorking2 from "@/assets/campus-working-2.jpg";
import campusStudents1 from "@/assets/campus-students-1.jpg";

const VisionPedagogique = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section - Navy Blue */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-20 bg-background">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${campusStudy})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/30 to-background" />
        
        <div className="relative z-10 container mx-auto px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Notre <span className="text-primary">Vision</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto font-medium"
          >
            Challenger, Encadrer, Préparer
          </motion.p>
        </div>
      </section>

      {/* Section 1: Vous révéler - Beige with background photo */}
      <section className="py-20 bg-section-light-bg relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusStudents1} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">
              Vous révéler, aux autres comme à <span className="text-primary">vous-même</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg">
                  La "prépa" : défendre ce qui doit l'être, penser ce qui doit être
                </h3>
              </div>
              <p className="text-section-light-muted leading-relaxed">
                Depuis quelques années, des tendances se dessinent dans l'éducation et la classe préparatoire en particulier : dissertations « en kit », clonage d'exercices mathématiques vite oubliés, <em>name dropping</em> tenant lieu de vernis culturel, apprentissage mécanique se substituant à l'esprit critique – <em>kritikē</em> en grec, qui signifie « art de discerner »…
              </p>
              <p className="text-section-light-muted leading-relaxed">
                L'inflation des diplômes – qui en amoindrit la valeur sur le marché du travail – est remontée d'un cran, et la sélection est à présent plus rude à la sortie des Grandes Écoles. Il ne s'agit donc plus seulement d'entrer en grande école mais bien d'en « sortir » avec les meilleures compétences possibles.
              </p>
              <p className="text-section-light-muted leading-relaxed">
                WeiD se donne et vous donne les moyens d'y faire face. Exigence et émulation pour vous permettre d'élever votre capacité à argumenter <em>personnellement</em>, de gagner en autonomie de pensée, de maîtriser des mathématiques, d'effectuer des progrès inespérés en langues…
              </p>
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                <p className="text-section-light-fg font-medium italic">
                  "Réussir sa prépa, pour nous, c'est préparer une réussite durable."
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg">
                  L'éloquence fondée sur les connaissances
                </h3>
              </div>
              <p className="text-section-light-muted leading-relaxed">
                On trouve de tout aujourd'hui, même des coachs <em>de vie</em>... Il est bon de travailler l'éloquence mais elle est, telle un palais du grand Canal de Venise, peu de choses sans des fondations solides. Les connaissances font l'éloquence et non l'inverse.
              </p>
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <Quote className="w-8 h-8 text-primary/60 mb-3" />
                <p className="text-gray-900 font-serif text-lg italic">
                  "L'éloquence sans la connaissance, c'est du vent. Fondée sur la connaissance, c'est du tonnerre."
                </p>
              </div>
              <p className="text-section-light-muted leading-relaxed">
                Pour apprendre à mieux se connaître, assumer le peu d'expériences vécues, savoir transmettre les meilleures informations sur elles et sur vous, apprendre à gagner en sérénité, lucidité, savoir diriger et rediriger un entretien, nous préparons sur le long terme.
              </p>
              <img
                src={campusWorking}
                alt="Étudiants WeiD en cours"
                className="rounded-2xl shadow-xl w-full mt-6 object-cover"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Notre éthique - Navy Blue with background photo */}
      <section className="py-20 bg-background relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusWorking2} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Notre <span className="text-primary">éthique</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Nos étudiants ne sont pas des statistiques */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-card rounded-2xl p-8 border border-border/50"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Users className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-foreground">
                  Nos étudiants ne sont pas des statistiques
                </h3>
              </div>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  L'éducation tend à devenir un marché sur lequel une tendance se dessine malheureusement depuis trop longtemps : profiter, au moyen de désinformation publicitaire et de classements trafiqués, de l'anxiété des parents quant à la réussite de leurs enfants et de la fébrilité des étudiants devant des choix qui engagent leur avenir.
                </p>
                <p>
                  Classements publiés sur plusieurs années pour masquer un déclin récent des résultats, seconde voire troisième marque pour augmenter le chiffre d'affaires tout en masquant les résultats de candidats non assumés, 30 intégrés sur 100 pour afficher 85% de réussite…
                </p>
                <p>
                  N'est-il d'ailleurs pas étonnant que des professeurs, ayant connaissance de leurs effectifs et supposés constituer des exemples, acceptent de cautionner de tels subterfuges ?
                </p>
                <p className="font-medium text-foreground">
                  Nous remettons l'exigence, l'éducation et le respect des étudiants et des parents au cœur de nos préoccupations.
                </p>
                <p>
                  Il en va de l'éducation comme de la santé publique : plus vous y mettez de l'administratif et moins les compétences et l'enthousiasme s'expriment. Il en va de l'éducation comme des mauvaises marques : plus vous avez besoin d'y mettre de « force de vente », plus ce que vous faites manque de force.
                </p>
                <p className="italic">
                  L'argent doit aller au bon endroit, non dans ce qui étouffe ou dans ce qui fanfaronne mais dans la formation.
                </p>
              </div>
            </motion.div>

            {/* La confiance */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl p-8 border border-border/50"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Heart className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-foreground">
                  La confiance, non en mots... mais en actes
                </h3>
              </div>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  La réussite dans le secondaire puis dans le supérieur suppose une préparation exigeante mais stimulante. Elle suppose aussi de la <strong className="text-foreground">confiance</strong> : en soi comme aux autres. Avant de s'engager dans des études longues, il faut avoir conscience qu'il s'agit d'un investissement : or, il faut savoir dans quoi.
                </p>
                <p>
                  Avec WeiD, vous savez à l'avance avec quels professeurs vous travaillez, avec combien d'étudiants vous constituez une classe et que l'essentiel ira dans la qualité de l'enseignement et de l'encadrement pédagogique, non dans l'administratif et la communication.
                </p>
                <div className="bg-primary/5 rounded-xl p-4 border border-primary/20 space-y-3">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm">
                      <strong className="text-foreground">Entretien rigoureux :</strong> Tous nos étudiants sont sélectionnés au terme d'un entretien portant sur les connaissances académiques, vos centres d'intérêt personnels, et les raisons qui vous conduisent à envisager des études supérieures.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm">
                      <strong className="text-foreground">Classes limitées :</strong> WeiD limite à 25 le nombre d'étudiants par classe, auxquels peuvent s'ajouter 3 exonérés de frais, si nous le jugeons nécessaire et juste.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-sm">
                      <strong className="text-foreground">Préparation intense :</strong> L'assurance d'une préparation intense et efficace, pour vos preuves écrites comme orales, avec l'engagement des meilleures équipes.
                    </p>
                  </div>
                </div>
                <p className="font-medium text-foreground">
                  Nous jugeons votre capacité à réussir et votre motivation autant que vos résultats antérieurs.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 3: Un certain rapport au savoir */}
      <section className="py-20 bg-section-light-bg relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">
              Un certain rapport au <span className="text-primary">savoir</span>
            </h2>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            {/* Introduction - Promesse honnête */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-8 border border-border mb-12"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Target className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg">
                  Nous ne vous promettons pas la lune
                </h3>
              </div>
              <p className="text-section-light-muted leading-relaxed text-lg">
                Et ne vous cachons pas sous terre. Nous ne garantissons pas HEC ni l'X : nous nous assurons que vous aurez <strong className="text-section-light-fg">la meilleure école possible selon vos capacités</strong>.
              </p>
            </motion.div>

            {/* Ce que la prépa est pour nous */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-8 mb-8">
                <p className="text-section-light-muted leading-relaxed mb-4">
                  Pour certains, la prépa c'est « marche ou crève ». Pour d'autres, apprends par cœur et tais-toi. Pour d'autres encore, fonds-toi dans le moule et renie-toi.
                </p>
                <p className="text-section-light-fg font-semibold text-lg">
                  Pour nous, c'est :
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {[
                  "Comprends ce que tu racontes",
                  "Maîtrise ta manière de l'écrire et de le dire",
                  "Tes soft skills ne feront pas illusion longtemps",
                  "La compétence fait l'éloquence et non l'inverse",
                  "La confiance en soi n'est pas un moyen, c'est le résultat d'un travail",
                  "Prends ce que tu fais au sérieux sans te prendre au sérieux",
                  "Cultive tes intérêts artistiques, culturels et sportifs",
                ].map((principe, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start gap-3 bg-white rounded-xl p-4 border border-border"
                  >
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <p className="text-section-light-fg font-medium">{principe}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Notre responsabilité */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-8 border border-border text-center"
            >
              <Quote className="w-10 h-10 text-primary/40 mx-auto mb-4" />
              <p className="text-section-light-fg font-serif text-xl leading-relaxed italic">
                "Chez WeiD, nous traitons un programme, pas uniquement des sujets ayant des chances de tomber : nous considérons avoir une responsabilité quant au niveau des étudiants qui seront diplômés d'une Grande École."
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default VisionPedagogique;
