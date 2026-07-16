import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { Quote } from "lucide-react";
import campusWorking1 from "@/assets/campus-working-1.jpg";
import campusWorking2 from "@/assets/campus-working-2.jpg";
import inaugurationWeid from "@/assets/inauguration-weid.jpg";
import campusStudents1 from "@/assets/campus-students-1.jpg";
import campusStudents2 from "@/assets/campus-students-2.jpg";
import simonChaussende from "@/assets/simon-chaussende.png";
import attelageConference from "@/assets/attelage-conference.jpg";
import etudianteMontagneWeid from "@/assets/etudiante-montagne-weid.jpg";
import weidStudentsGroup from "@/assets/weid-students-group.jpg";
import weidHoodieLogo from "@/assets/weid-hoodie-logo.jpg";
import campusConference from "@/assets/campus-conference.jpg";
import affinitesConference from "@/assets/affinites-conference.jpg";
import campusLecture from "@/assets/campus-lecture.jpg";
import etudiantsJambvilleTemple from "@/assets/etudiants-jambville-temple.jpg";
import pierreHenriChappaz from "@/assets/shareholders/pierre-henri-chappaz.jpeg";

// Import testimonial photos
import christopheSimondPhoto from "@/assets/testimonial-christophe-simond.png";
import benjaminMephonPhoto from "@/assets/testimonial-benjamin-mephon.png";
import adrienHajeriPhoto from "@/assets/testimonial-adrien-hajeri.png";
import jeanneFévrierPhoto from "@/assets/testimonial-jeanne-fevrier.png";
import sophieAurantPhoto from "@/assets/testimonial-sophie-aurant.png";
import christopheSteenerPhoto from "@/assets/testimonial-christophe-stener.png";
import lazareHochetRaabPhoto from "@/assets/testimonial-lazare-hochet-raab.png";
import romanBlanchardPhoto from "@/assets/testimonial-roman-blanchard.png";
import samanthaCarbarrusPhoto from "@/assets/testimonial-samantha-cabarrus.png";
import thierryLouzierPhoto from "@/assets/testimonial-thierry-louzier.png";
import jaimeCarneirosPhoto from "@/assets/testimonial-jaime-carneiro.png";

const NotreHistoire = () => {
  useDocumentHead({
    title: 'Notre histoire — WeiD Education',
    description: "L'histoire de WeiD Education : une rencontre, une philosophie et l'ambition de conjuguer excellence et bienveillance. Découvrez la genèse de notre établissement à Paris.",
    canonicalUrl: 'https://weid.education/notre-histoire',
  });

  const testimonials = [
    {
      quote: "J'avoue avoir été sceptique lorsque ma fille Romane m'a annoncé vouloir « khûber » dans cette toute nouvelle institution. La différence ici ? Une bienveillance des professeurs, avec des encouragements, des conseils, évitant le rabaissement systématique souvent pratiqué dans d'autres établissements. Une présence permanente de l'encadrement avec une réelle écoute des étudiants et une prise en compte de leurs remarques. Chez WeiD, le professeur est un pédagogue, mais aussi un conseiller, un sage au service de ses élèves pour les faire parvenir à un niveau d'excellence et d'épanouissement dans et par le travail. WeiD démontre que pousser à l'excellence et au dépassement de soi tout en étant humain et bienveillant est possible.",
      author: "Christophe Simond",
      role: "Père de Romane (ESSEC 2024)",
      photo: christopheSimondPhoto
    },
    {
      quote: "WeiD c'est : un super enseignement grâce à d'excellents professeurs, un effectif réduit qui permet aux élèves de mieux apprendre et comprendre. C'est une super prépa et je suis content d'avoir été élève à Weid. Les petits effectifs, les locaux ouverts 24/24h et l'engagement des professeurs envers leurs élèves ont été les éléments les plus marquants de ma scolarité là-bas.",
      author: "Benjamin Mephon",
      role: "Étudiant Maths Appli / HGG (ESSEC 2024)",
      photo: benjaminMephonPhoto
    },
    {
      quote: "Je retiens de mon passage à WeiD l'excellente ambiance au sein des classes ainsi que l'attention particulière que l'équipe éducative porte envers les étudiants. En effet, j'ai apprécié le soutien permanent de cette équipe et le fait que ses membres soient toujours à l'écoute des élèves. J'ajoute que le cadre de travail est optimal pour des préparationnaires (bureaux ouverts 7J/7, 24h/24) et que j'ai beaucoup profité des méthodes et enseignements des professeurs.",
      author: "Adrien Hajeri",
      role: "Étudiant Maths Appro / ESH (HEC 2024)",
      photo: adrienHajeriPhoto
    },
    {
      quote: "Aucun regret, j'étais ravie d'être là cette année et si c'était à refaire je recommencerais. WeiD m'a permis d'intégrer l'Essec. Chez WeiD, j'ai beaucoup apprécié les effectifs réduits dans les classes, l'ambiance de très saine compétition et tournée vers l'entraide ainsi que le dévouement des professeurs. Le système des majeures m'a aidé tout au long de l'année, à structurer notamment mes entretiens de personnalité.",
      author: "Jeanne Février",
      role: "Étudiante Maths Appli / ESH (ESSEC 2024)",
      photo: jeanneFévrierPhoto
    },
    {
      quote: "WeiD offre une approche pédagogique qui allie enseignement d'excellence et suivi personnalisé. Des conférences, des sorties culturelles, des Master Class thématiques permettent de cultiver la curiosité et d'appréhender différents environnements. Accéder à la connaissance demande un effort continu et des passages rudes à traverser. Ces années sont fondatrices dans un cursus. L'équipe WeiD fait un travail remarquable tant par son engagement que par sa disponibilité. L'enthousiasme et l'entraide sont également des valeurs clés de cette Prépa.",
      author: "Sophie Aurant",
      role: "Mère de Alexandre (ESCP 2024)",
      photo: sophieAurantPhoto
    },
    {
      quote: "Ma dernière année de prépa a été absolument géniale. J'ai rarement senti autant de cohésion, d'esprit d'équipe et de bien-être avec des camarades et professeurs. Sur le plan académique, j'ai véritablement fait l'expérience d'une prise de niveau impressionnante dans toutes les matières.",
      author: "Lazare Hochet-Raab",
      role: "Étudiant Maths Appli / HGG (ESSEC 2025)",
      photo: lazareHochetRaabPhoto
    },
    {
      quote: "WeiD a changé beaucoup de choses dans mon parcours dans le monde de la prépa. Au-delà des originalités proposées (majeures, exposés, cours de Python avec un vrai professionnel), la prépa se démarque par sa rigueur et sa bienveillance sincère. Un grand merci à tous les professeurs et l'équipe pédagogique pour cette superbe année qui a tout changé dans ma conception de la classe préparatoire.",
      author: "Roman Blanchard",
      role: "Étudiant Maths Appli / HGG (EDHEC 2025)",
      photo: romanBlanchardPhoto
    },
    {
      quote: "Mon fils Valentin a intégré la prépa ECG WEID en 2022 afin de préparer les concours des grandes écoles de commerce, nous en sommes ravis. En effet, nous avons rencontré une équipe pédagogique à l'écoute et stimulante qui mène avec bienveillance ses élèves vers l'excellence. Une prépa à taille humaine soucieuse du bien-être de ses élèves et désireuse de les accompagner jusqu'au bout, à la réussite.",
      author: "Samantha Cabarrus",
      role: "Mère de Valentin",
      photo: samanthaCarbarrusPhoto
    },
    {
      quote: "Je me félicite chaque jour d'avoir mis mes deux enfants chez WeiD. Etant en mesure de comparer avec d'autres prépas HEC, il ressort que WeiD est une véritable prépa d'excellence, très sensiblement supérieure à d'autres prépas pourtant également très réputées. Tout d'abord, la direction a porté un soin particulier dans le choix des professeurs : ils sont sans conteste d'un très haut niveau, non seulement en maîtrise des matières enseignées, mais aussi en termes de pédagogie en lien direct avec l'objectif d'une prépa.",
      author: "Thierry Louzier",
      role: "Parent de deux enfants (2024)",
      photo: thierryLouzierPhoto
    },
    {
      quote: "Sans anticiper sur les résultats de mon fils aux épreuves des concours, je tiens à vous remercier pour l'excellence de l'enseignement dispensé par WeiD. Au-delà de la très grande compétence des enseignants que j'ai pu apprécier en lisant les corrigés, leur disponibilité et leur intérêt manifeste pour leurs élèves, dont m'a témoigné Hadrien, augurent, j'en suis convaincu, du succès de votre sympathique école comme l'une des meilleures Prépas de France.",
      author: "Christophe Stener",
      role: "Père de Hadrien (ESCP 2023)",
      photo: christopheSteenerPhoto
    },
    {
      quote: "J'ai choisi WeiD pour faire mon année de khûbe et très franchement je pense que c'est la meilleure décision que j'ai pu faire de ma vie. J'appréhendais la prépa privée car j'avais eu plusieurs mauvais retours sur comment les professeurs étaient parfois froids et non impliqués... Mais WeiD m'a prouvé tout le contraire, une ambiance bienveillante, presque familiale qui place le bien-être et l'épanouissement académique de l'élève devant les statistiques de prépa. Personne n'est mis à l'écart et nous fonctionnons comme une grande famille.",
      author: "Jaime Carneiro",
      role: "Étudiant Maths Appli / HGG (ESSEC 2025)",
      photo: jaimeCarneirosPhoto
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center bg-background overflow-hidden">
        <div className="absolute inset-0">
          <img src={inaugurationWeid} alt="Inauguration WeiD" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/20 to-background/80" />
        </div>
        <div className="container mx-auto px-4 py-32 text-center relative z-10">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-primary font-medium tracking-wider uppercase text-sm"
          >
            WeiD
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-serif font-bold text-foreground mt-4 mb-6"
          >
            Notre Histoire
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-white max-w-3xl mx-auto font-light"
          >
            Raisons profondes, rencontres humaines, volontés concordantes
          </motion.p>
        </div>
      </section>

      {/* La Rencontre - Fond clair, encart bleu à gauche, photo à droite */}
      <section className="py-24 bg-section-light-bg">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8 items-stretch"
          >
            {/* Texte dans encart bleu - 2/3 */}
            <div className="bg-navy-deep rounded-2xl p-8 md:p-10 flex flex-col justify-center md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-6">La rencontre</h2>
              <div className="prose prose-lg max-w-none text-white/90 space-y-4">
                <p>
                  C'est la rencontre de deux montagnards en novembre 2022. <strong className="text-white">David Colle</strong> et <strong className="text-white">Pierre-Henri Chappaz</strong> (Associé-gérant de Rothschild & Co, ESSEC) dînent ensemble pendant plus de trois heures et découvrent que leurs vues convergent sur l'éducation, le travail, et la culture.
                </p>
                <p>
                  Un grand nombre d'entreprises et d'institutions peinent à recruter de « très bons profils », disposant à la fois de compétences, de goût de l'effort, d'esprit critique et de hauteur de vue attendus. Les années de classe préparatoire demeurent les plus formatrices, les plus révélatrices de capacités de travail et d'agilité intellectuelle. Des formations d'excellence peuvent et doivent s'appuyer sur les forces propres à la classe préparatoire à la française. L'éducation est en train de devenir un commerce fondé sur l'inquiétude grandissante des familles et trop d'offres éducatives vendent du rêve que la réalité ne confirme pas.
                </p>
                <p className="text-white/80">
                  Rendez-vous est pris pour un pitch deck du projet un mois plus tard. En janvier, la décision est prise avec Simon Chaussende de créer WeiD. Les fonds seront levés en juin et WeiD ouvrira ses portes en septembre.
                </p>
              </div>
            </div>
            
            {/* Photo - 1/3 */}
            <div className="rounded-2xl overflow-hidden min-h-[300px]">
              <img src={etudianteMontagneWeid} alt="Étudiante WeiD face aux montagnes" className="w-full h-full object-cover" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* L'attelage - Fond sombre, photo à gauche, encart blanc à droite */}
      <section className="py-24 bg-navy-deep">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8 items-stretch"
          >
            {/* Photo - 1/3 */}
            <div className="rounded-2xl overflow-hidden order-2 md:order-1 min-h-[300px]">
              <img src={attelageConference} alt="Conférence WeiD" className="w-full h-full object-cover" />
            </div>
            
            {/* Texte dans encart blanc - 2/3 */}
            <div className="bg-white rounded-2xl p-8 md:p-10 order-1 md:order-2 flex flex-col justify-center md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mb-6">L'attelage</h2>
              <div className="prose prose-lg max-w-none text-gray-700 space-y-4">
                <p>
                  Nous avons donc créé WeiD en 6 mois. Notre credo au lancement tenait en quelques mots : si nous pouvons faire mieux, nous devons faire mieux.
                </p>
                <blockquote className="border-l-4 border-primary pl-4 py-2 bg-gray-50 rounded-r-lg space-y-4">
                  <p>
                    <strong className="text-navy-deep">Simon Chaussende</strong> a été un de mes plus brillants étudiants en classe préparatoire HEC. Nous avions au moment de son intégration partagé nos sentiments sur l'éducation, la classe préparatoire et les Grandes Écoles. Son sérieux ne l'avait pas empêché d'être élu président du Bureau des élèves d'HEC, ce qui demande quelques qualités charismatiques et politiques pour bien dialoguer avec l'administration, à la suite de quoi il a pu obtenir un double diplôme HEC-X.
                  </p>
                  <p>
                    De moi, je dirai peu de choses. Des phrases, inspirées d'auteurs que j'aime, auxquelles je tiens pour WeiD : « ce qu'on dit, on le sait déjà », « prendre au sérieux ce qu'on fait, non ce qu'on est », « prendre garde au plus grand danger qui soit : laisser la vie nous devenir quotidienne », « avoir conscience de ce qu'on doit aux autres et de ce qu'on doit à soi-même ». Et quand j'entends « c'est comme ça que ça se fait », je réponds, « peu importe si ce n'est pas ainsi que je veux le faire ».
                  </p>
                  <p className="text-sm text-gray-500 not-italic">— David Colle</p>
                </blockquote>
                <blockquote className="border-l-4 border-navy-deep pl-4 py-2 bg-navy-deep/5 rounded-r-lg">
                  <p className="italic mb-1">« Ce n'est pas le nombre qui compte mais l'énergie qu'une idée vient mobiliser »</p>
                  <p className="text-sm text-gray-500">— Stefan Zweig</p>
                </blockquote>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Une Philosophie - Fond clair, encart bleu à gauche, photo à droite */}
      <section className="py-24 bg-section-light-bg">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8 items-stretch"
          >
            {/* Texte dans encart bleu - 2/3 */}
            <div className="bg-navy-deep rounded-2xl p-8 md:p-10 flex flex-col justify-center md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-6">Une philosophie</h2>
              <div className="prose prose-lg max-w-none text-white/90 space-y-4">
                <p>
                  Une <strong className="text-white">philosophie du temps long</strong> : une éducation forte, ce n'est pas "prendre et jeter". L'éducation est comme un livre auquel on tient. On le conserve précieusement, on l'annote, on en relit des passages, on y revient.
                </p>
                <p>
                  Concernant la classe préparatoire, WeiD a été initialement créé pour instaurer un <strong className="text-white">continuum</strong> entre le lycée, la classe préparatoire, les Grandes Écoles et le monde professionnel. Au-delà de la classe préparatoire, WeiD devra être une communauté active et un véritable <strong className="text-white">écosystème</strong> rassemblant professeurs, les diverses promotions d'étudiants et tous ceux qui vont y participer à promouvoir la connaissance dont WeiD tire son nom.
                </p>
                <p>
                  Nous considérons qu'il est de notre <strong className="text-white">devoir</strong> d'œuvrer, dans une société, à rendre rentable ce qui est durable et durable ce qui est rentable. Nous voulons aussi combattre dans l'éducation française le fossé qui sépare le public du privé, et perpétuer, dans l'éducation en général ce qui doit l'être : l'exigence vis-à-vis de la connaissance, du travail, de la rigueur, mais avec cette part essentielle dévolue au doute et l'esprit critique.
                </p>
                <p>
                  Ainsi, WeiD a pour mission de mieux articuler dans les formations les <strong className="text-white">Humanités</strong>, nécessaires à appréhender le monde économique, social, politique, les <strong className="text-white">Mathématiques</strong>, les disciplines professionnalisantes conditionnant un <strong className="text-white">Management</strong> efficace et responsable et la maîtrise des <strong className="text-white">Technologies</strong> et des opportunités qu'elles offrent.
                </p>
              </div>
            </div>
            
            {/* Photo - 1/3 */}
            <div className="rounded-2xl overflow-hidden min-h-[300px]">
              <img src={etudiantsJambvilleTemple} alt="Étudiants WeiD à Jambville" className="w-full h-full object-cover object-right" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Donner Envie - Fond sombre, photo à gauche, encart blanc à droite */}
      <section className="py-24 bg-navy-deep">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8 items-stretch"
          >
            {/* Photo - 1/3 */}
            <div className="rounded-2xl overflow-hidden order-2 md:order-1 min-h-[300px]">
              <img src={campusStudents2} alt="Étudiants WeiD" className="w-full h-full object-cover" />
            </div>
            
            {/* Texte dans encart blanc - 2/3 */}
            <div className="bg-white rounded-2xl p-8 md:p-10 order-1 md:order-2 flex flex-col justify-center md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mb-6">Donner envie</h2>
              <div className="prose prose-lg max-w-none text-gray-700 space-y-4">
                <p>
                  Nous nous étions donné 3 ans pour conduire WeiD à apparaître comme une classe préparatoire qui compte, c'est-à-dire sérieuse, très efficace pour faire progresser des préparationnaires qui n'auraient pas nécessairement un passé académique remarquable, et au sein de laquelle l'état d'esprit est le bon. <strong className="text-navy-deep">Nous l'avons fait en 2 ans.</strong>
                </p>
                <p className="text-xl font-serif text-navy-deep text-center py-4">
                  Comment résumer un état d'esprit ?
                </p>
                <p>
                  Donner envie à des professeurs d'exercer leur métier, à des étudiants de progresser chaque jour. Donner envie à chacun d'œuvrer au mieux et dans une même direction.
                </p>
                <p>
                  Depuis le départ chez WeiD, j'entends les professeurs partager leurs sentiments sur les étudiants, sur leurs lectures, sur des pièces de théâtre, des concerts, des films ou des compétitions sportives. Peu voire pas du tout sur des considérations administratives. Pour les professeurs, une bonne administration doit ressembler non à une cage d'acier mais à une brume automnale.
                </p>
                <div className="flex flex-wrap gap-4 justify-center pt-6 not-prose">
                  {[
                    { word: "Détermination", color: "bg-gradient-to-r from-primary to-orange-400" },
                    { word: "Curiosité", color: "bg-gradient-to-r from-navy-deep to-blue-700" },
                    { word: "Enthousiasme", color: "bg-gradient-to-r from-emerald-600 to-teal-500" }
                  ].map((item, index) => (
                    <motion.span 
                      key={index} 
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.15, duration: 0.4 }}
                      whileHover={{ scale: 1.05, y: -2 }}
                      className={`px-6 py-3 ${item.color} rounded-xl text-white font-bold text-lg shadow-lg cursor-default`}
                    >
                      {item.word}
                    </motion.span>
                  ))}
                </div>
                <p className="text-sm text-gray-500 italic text-center">
                  Qu'il concerne un étudiant, un professeur, un membre du staff, tout recrutement se fonde et se fondera toujours sur ces trois mots.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Affinités électives - Fond clair, encart bleu à gauche, photo à droite */}
      <section className="py-24 bg-section-light-bg">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8 items-stretch"
          >
            {/* Texte dans encart bleu - 2/3 */}
            <div className="bg-navy-deep rounded-2xl p-8 md:p-10 flex flex-col justify-center md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-6">Affinités électives</h2>
              <div className="prose prose-lg max-w-none text-white/90 space-y-4">
                <p>
                  Certains professeurs ronronnent, d'autres détonnent. Nul besoin de préciser ceux qu'on aime… Une des raisons d'être de WeiD est de défendre, promouvoir, valoriser uniquement ceux qui marquent les esprits et passionnent, ceux qui transmettent mais aussi inspirent.
                </p>
                <p>
                  J'ai immédiatement pu compter sur le soutien de professeurs « légendaires » dans leur discipline : <strong className="text-white">Daniel Saadoun</strong> et <strong className="text-white">Jacques Malet</strong>, professeurs de philosophie et de mathématiques, anciens concepteurs de sujets de l'ENA ou d'HEC, <strong className="text-white">Charlotte Audiard</strong> et <strong className="text-white">Axel Delmotte</strong> pour la langue de Shakespeare, <strong className="text-white">Jean-François Cailleux</strong> pour celle de Goethe, ou encore <strong className="text-white">Alban Moreau</strong> et <strong className="text-white">Blaise Bachofen</strong> étant certains aux côtés desquels j'avais pu envoyer des cohortes d'étudiants sur les campus d'HEC, de l'ESSEC, l'ESCP...
                </p>
                <p>
                  Toute bonne équipe associe l'expérience à la fougue, surtout quand celle-ci est déterminée et partage les mêmes valeurs quant à l'éducation.
                </p>
                <p>
                  Nous partageons tous des valeurs communes d'engagement fort pour chaque étudiant de WeiD, de passion de la discipline enseignée, de plaisir de travailler ensemble et de créer l'environnement le plus propice à l'émulation.
                </p>
              </div>
            </div>
            
            {/* Photo - 1/3 */}
            <div className="rounded-2xl overflow-hidden min-h-[300px]">
              <img src={affinitesConference} alt="Conférence WeiD" className="w-full h-full object-cover object-center" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Le Nom - Fond sombre, photo à gauche, encart blanc à droite */}
      <section className="py-24 bg-navy-deep">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8 items-stretch"
          >
            {/* Photo - 1/3 */}
            <div className="rounded-2xl overflow-hidden order-2 md:order-1 min-h-[300px]">
              <img src={weidHoodieLogo} alt="Sweat WeiD avec logo" className="w-full h-full object-cover object-center" />
            </div>
            
            {/* Texte dans encart blanc - 2/3 */}
            <div className="bg-white rounded-2xl p-8 md:p-10 order-1 md:order-2 flex flex-col justify-center md:col-span-2">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mb-6">Le nom</h2>
              <div className="prose prose-lg max-w-none text-gray-700 space-y-4">
                <p>
                  Quand il s'agit de décider d'un nom à la veille d'un lancement, alors que les idées sont trop nombreuses et qu'aucune ne semble bonne, ou que certaines font, avec le recul, éclater de rire, on se sent bien seul. Pourtant, contre vents et marées, ce sera WeiD.
                </p>
                <blockquote className="border-l-4 border-primary pl-4 py-2 bg-gray-50 rounded-r-lg">
                  <p className="italic mb-1">« Oser, c'est perdre pied momentanément. Ne pas oser, c'est se perdre soi-même »</p>
                  <footer className="text-sm text-gray-500 not-italic">— Kierkegaard</footer>
                </blockquote>
                <p>
                  C'est la racine la plus ancienne des langues indo-européennes pour désigner le Savoir ou la <strong className="text-navy-deep">Connaissance</strong>. Le mot a donc pour nous un sens fort. Car à une époque où les technologies mettent trop de lumière sur la désinformation, l'invective, l'influence, la sur-communication, le narcissisme, WeiD veut que l'éloquence se fonde sur la connaissance et non qu'elle ait pour fonction d'en masquer l'absence.
                </p>
                <p className="text-xl font-serif text-navy-deep text-center">
                  WeiD : deux solides consonnes protégeant deux fragiles voyelles.
                </p>
                <div className="flex justify-center gap-3 flex-wrap pt-2 not-prose">
                  <span className="px-3 py-1 bg-primary/10 rounded-lg"><strong className="text-primary">W</strong>isdom</span>
                  <span className="px-3 py-1 bg-primary/10 rounded-lg"><strong className="text-primary">E</strong>ducation</span>
                  <span className="px-3 py-1 bg-primary/10 rounded-lg"><strong className="text-primary">I</strong>ntegrity</span>
                  <span className="px-3 py-1 bg-primary/10 rounded-lg"><strong className="text-primary">D</strong>ignity</span>
                </div>
                <p className="text-center italic text-gray-500">
                  Question lancinante… mais comment prononcez-vous cela ? We-iD ? Comme Oui Heidi ? <strong className="text-navy-deep">Prononcez comme vous voulez.</strong>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Témoignages - Beige */}
      <section className="py-24 bg-section-light-bg relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">Témoignages</h2>
            <p className="text-section-light-muted text-lg">Parents et élèves parlent de WeiD</p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.05, 0.3) }}
                className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:border-primary/30 transition-all duration-300 hover:shadow-lg flex flex-col"
              >
                <Quote className="w-6 h-6 text-primary/30 mb-3 flex-shrink-0" />
                <p className="text-section-light-muted text-sm leading-relaxed mb-4 flex-grow">
                  {testimonial.quote}
                </p>
                <div className="border-t border-gray-200 pt-4 flex items-center gap-4">
                  <img 
                    src={testimonial.photo} 
                    alt={testimonial.author}
                    className="w-16 h-16 rounded-full object-cover border-2 border-primary/20"
                  />
                  <div>
                    <p className="font-semibold text-section-light-fg">{testimonial.author}</p>
                    <p className="text-sm text-primary">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default NotreHistoire;
