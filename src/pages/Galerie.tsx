import { useState } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageHero } from '@/components/PageHero';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { useDocumentHead } from '@/hooks/useDocumentHead';

// Campus & vie quotidienne
import campusRunning from '@/assets/campus-running.jpg';
import campusConference from '@/assets/campus-conference.jpg';
import campusSport1 from '@/assets/campus-sport-1.png';
import campusFootball from '@/assets/campus-football.png';
import campusClassroom from '@/assets/campus-classroom.jpg';
import campusClassroom1 from '@/assets/campus-classroom-1.jpg';
import campusClassroom2 from '@/assets/campus-classroom-2.jpg';
import campusStudents1 from '@/assets/campus-students-1.jpg';
import campusStudents2 from '@/assets/campus-students-2.jpg';
import campusStudyGirl from '@/assets/campus-study-girl.jpg';
import campusStudyRoom from '@/assets/campus-study-room.jpg';
import campusWorking1 from '@/assets/campus-working-1.jpg';
import campusWorking2 from '@/assets/campus-working-2.jpg';
import campusWorking3 from '@/assets/campus-working-3.jpg';
import campusWorking4 from '@/assets/campus-working-4.jpg';
import campusCourtyard from '@/assets/campus-courtyard.jpg';
import campusEntrance from '@/assets/campus-entrance.jpg';
import campusMainHall from '@/assets/campus-main-hall.jpg';
import campusExteriorSunset from '@/assets/campus-exterior-sunset.jpg';
import campusPiano from '@/assets/campus-piano.jpg';
import campusLecture from '@/assets/campus-lecture.jpg';
import galleryStudy from '@/assets/gallery-study.jpg';
import galleryAmphitheater from '@/assets/gallery-amphitheater.jpg';
import galleryGroupChateau from '@/assets/gallery-group-chateau.jpg';
import galleryClassroomWeid from '@/assets/gallery-classroom-weid.jpg';
import aboutStudentsJoy from '@/assets/about-students-joy.jpg';
import weidElevesDrone from '@/assets/weid-eleves-drone.jpg';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';

import heroStudents from '@/assets/hero-students.jpg';
import etudiantsGroupeJambville from '@/assets/gallery/etudiants-groupe-jambville.jpg';
import inaugurationRuban from '@/assets/gallery/inauguration-ruban.jpg';
import etudiantsOrangeScene from '@/assets/gallery/etudiants-orange-scene.jpg';
import concertPaulPiano from '@/assets/gallery/concert-paul-piano.jpg';
import etudiantsNeigeFenetre from '@/assets/gallery/etudiants-neige-fenetre.jpg';
import conferenceAgora from '@/assets/gallery/conference-agora.jpg';
import agoraPianoVide from '@/assets/gallery/agora-piano-vide.jpg';
import terrasseNeige from '@/assets/gallery/terrasse-neige.jpg';
import inaugurationRubanCoupe from '@/assets/gallery/inauguration-ruban-coupe.jpg';
import etudiantsJambvilleLarge from '@/assets/gallery/etudiants-jambville-large.jpg';
import etudiantsTerrasseJeux from '@/assets/gallery/etudiants-terrasse-jeux.jpg';
import etudiantsSki from '@/assets/gallery/etudiants-ski.jpg';

// Séminaires
import seminaireContrejour from '@/assets/seminaires/seminaire-contrejour.jpg';
import seminaireDetente from '@/assets/seminaires/seminaire-detente.jpg';
import seminaireEntraideForet from '@/assets/seminaires/seminaire-entraide-foret.jpg';
import seminaireEntraideStructure from '@/assets/seminaires/seminaire-entraide-structure.jpg';
import seminaireGroupeForet from '@/assets/seminaires/seminaire-groupe-foret.jpg';
import seminaireHecEntree from '@/assets/seminaires/seminaire-hec-entree.jpg';
import seminaireInsepConvivialite from '@/assets/seminaires/seminaire-insep-convivialite.jpg';
import seminaireLeader from '@/assets/seminaires/seminaire-leader.jpg';
import seminaireLouvreEchange from '@/assets/seminaires/seminaire-louvre-echange.jpg';
import seminaireLouvreVisite from '@/assets/seminaires/seminaire-louvre-visite.jpg';
import seminaireMilitaireCohesion from '@/assets/seminaires/seminaire-militaire-cohesion.jpg';
import seminaireMilitaireEscalade from '@/assets/seminaires/seminaire-militaire-escalade.jpg';
import seminaireOutdoorObstacle from '@/assets/seminaires/seminaire-outdoor-obstacle.jpg';
import seminairePauseForet from '@/assets/seminaires/seminaire-pause-foret.jpg';
import seminairePriseParole from '@/assets/seminaires/seminaire-prise-parole.jpg';
import seminaireTeamDomaine from '@/assets/seminaires/seminaire-team-domaine.jpg';
import seminaireTeamGroupe from '@/assets/seminaires/seminaire-team-groupe.jpg';

// Travail & cours
import coachingIndividuel1 from '@/assets/travail/coaching-individuel-1.jpg';
import coachingIndividuel2 from '@/assets/travail/coaching-individuel-2.jpg';
import coursEncadrement from '@/assets/travail/cours-encadrement.jpg';
import coursInsepClasse from '@/assets/travail/cours-insep-classe.jpg';
import coursInsepEcran from '@/assets/travail/cours-insep-ecran.jpg';
import coursInsepEntraide from '@/assets/travail/cours-insep-entraide.jpg';
import coursInsepPresentation from '@/assets/travail/cours-insep-presentation.jpg';
import coursTableauWeid from '@/assets/travail/cours-tableau-weid.jpg';
import etudiantSourireDebout from '@/assets/travail/etudiant-sourire-debout.jpg';
import etudianteSourire from '@/assets/travail/etudiante-sourire.jpg';
import groupeInsepTravail from '@/assets/travail/groupe-insep-travail.jpg';
import groupeInsepWeid from '@/assets/travail/groupe-insep-weid.jpg';
import groupeTravailDocuments from '@/assets/travail/groupe-travail-documents.jpg';
import hecEtudiants from '@/assets/travail/hec-etudiants.jpg';
import hecIntervenant from '@/assets/travail/hec-intervenant.jpg';
import hecPresentation from '@/assets/travail/hec-presentation.jpg';
import travailBinome from '@/assets/travail/travail-binome.jpg';

// Travaux pratiques
import tpElectricite1 from '@/assets/tp-electricite-1.jpg';
import tpElectricite2 from '@/assets/tp-electricite-2.jpg';
import tpElectricite3 from '@/assets/tp-electricite-3.jpg';
import tpElectricite4 from '@/assets/tp-electricite-4.png';
import tpElectricite5 from '@/assets/tp-electricite-5.jpg';
import tpElectricite6 from '@/assets/tp-electricite-6.jpg';
import tpElectricite7 from '@/assets/tp-electricite-7.jpg';
import tpElectricite8 from '@/assets/tp-electricite-8.jpg';
import tpElectricite9 from '@/assets/tp-electricite-9.jpg';

import talentsEquestre1 from '@/assets/talents-action/talents-equestre-1.jpg';
import talentsEquestre2 from '@/assets/talents-action/talents-equestre-2.jpg';
import talentsEquestre3 from '@/assets/talents-action/talents-equestre-3.jpg';
import talentsEquestre4 from '@/assets/talents-action/talents-equestre-4.jpg';
import talentsPianoConcentration from '@/assets/talents-action/talents-piano-concentration.jpg';
import talentsPianoMains from '@/assets/talents-action/talents-piano-mains.jpg';
import talentsPianoProfil from '@/assets/talents-action/talents-piano-profil.jpg';
import talentsPianoSalle from '@/assets/talents-action/talents-piano-salle.jpg';
import talentsPianoSteinway from '@/assets/talents-action/talents-piano-steinway.jpg';
import talentsKayakSlalom1 from '@/assets/talents-action/talents-kayak-slalom-1.jpg';
import talentsKayakSlalom2 from '@/assets/talents-action/talents-kayak-slalom-2.jpg';
import talentsKayakSlalom3 from '@/assets/talents-action/talents-kayak-slalom-3.jpg';
import talentsVolleySmash from '@/assets/talents-action/talents-volley-smash.jpg';
import talentsCoursePodium from '@/assets/talents-action/talents-course-podium.jpg';
import talentsCourseDepart from '@/assets/talents-action/talents-course-depart.jpg';
import imadCourse from '@/assets/talents-action/imad-course.jpg';
import martinKayak from '@/assets/talents-action/martin-kayak.jpg';
import melvinVolley from '@/assets/talents-action/melvin-volley.jpg';
import margauxCheval from '@/assets/talents-action/margaux-cheval.jpg';

type Category = 'all' | 'campus' | 'seminaires' | 'travail' | 'talents';

interface GalleryImage {
  src: string;
  alt: string;
  category: Category;
}

const allImages: GalleryImage[] = [
  // Photos mélangées pour varier les catégories et éviter les répétitions
  { src: weidElevesDrone, alt: 'Étudiants WeiD formant le logo', category: 'campus' },
  { src: seminaireTeamDomaine, alt: 'Équipe au domaine', category: 'seminaires' },
  { src: galleryAmphitheater, alt: 'Amphithéâtre', category: 'travail' },
  { src: talentsPianoSteinway, alt: 'Piano Steinway', category: 'talents' },
  { src: heroStudents, alt: 'Étudiants WeiD', category: 'campus' },
  { src: etudiantsGroupeJambville, alt: 'Groupe d\'étudiants à Jambville', category: 'seminaires' },
  { src: campusConference, alt: 'Conférence', category: 'travail' },
  { src: talentsEquestre1, alt: 'Équitation', category: 'talents' },
  { src: etudiantsTerrasseJeux, alt: 'Étudiants jouant sur la terrasse', category: 'campus' },
  { src: seminaireLouvreVisite, alt: 'Visite du Louvre', category: 'seminaires' },
  { src: coachingIndividuel1, alt: 'Coaching individuel', category: 'travail' },
  { src: talentsKayakSlalom1, alt: 'Kayak slalom', category: 'talents' },
  { src: galleryGroupChateau, alt: 'Photo de groupe devant le château', category: 'campus' },
  { src: seminaireMilitaireEscalade, alt: 'Escalade militaire', category: 'seminaires' },
  { src: campusStudyGirl, alt: 'Étudiante concentrée', category: 'travail' },
  { src: margauxCheval, alt: 'Margaux à cheval', category: 'talents' },
  { src: campusCourtyard, alt: 'Cour du campus', category: 'campus' },
  { src: etudiantsJambvilleLarge, alt: 'Rassemblement des étudiants à Jambville', category: 'seminaires' },
  { src: galleryClassroomWeid, alt: 'Salle de classe WeiD', category: 'travail' },
  { src: martinKayak, alt: 'Martin en kayak', category: 'talents' },
  { src: concertPaulPiano, alt: 'Concert de piano dans l\'Agora', category: 'campus' },
  { src: seminaireContrejour, alt: 'Séminaire en contrejour', category: 'seminaires' },
  { src: hecPresentation, alt: 'Présentation HEC', category: 'travail' },
  { src: talentsVolleySmash, alt: 'Smash volleyball', category: 'talents' },
  { src: campusEntrance, alt: 'Entrée du campus', category: 'campus' },
  { src: seminaireEntraideForet, alt: 'Entraide en forêt', category: 'seminaires' },
  { src: coursInsepPresentation, alt: 'Présentation', category: 'travail' },
  { src: etudiantsSki, alt: 'Étudiants au ski', category: 'seminaires' },
  { src: inaugurationRuban, alt: 'Inauguration - Coupure du ruban', category: 'campus' },
  { src: seminaireHecEntree, alt: 'Entrée HEC', category: 'seminaires' },
  { src: campusStudents1, alt: 'Étudiants en cours', category: 'travail' },
  { src: talentsPianoConcentration, alt: 'Concentration au piano', category: 'talents' },
  { src: etudiantsNeigeFenetre, alt: 'Étudiants vus depuis la cour sous la neige', category: 'campus' },
  { src: seminaireInsepConvivialite, alt: 'Convivialité INSEP', category: 'seminaires' },
  { src: etudiantSourireDebout, alt: 'Étudiant souriant', category: 'travail' },
  { src: melvinVolley, alt: 'Melvin au volleyball', category: 'talents' },
  { src: campusMainHall, alt: 'Hall principal', category: 'campus' },
  { src: seminaireLeader, alt: 'Leadership', category: 'seminaires' },
  { src: groupeTravailDocuments, alt: 'Travail sur documents', category: 'travail' },
  { src: talentsEquestre3, alt: 'Équitation saut', category: 'talents' },
  { src: conferenceAgora, alt: 'Conférence dans l\'Agora', category: 'campus' },
  { src: etudiantsOrangeScene, alt: 'Étudiants sur scène en orange', category: 'seminaires' },
  { src: campusLecture, alt: 'Cours magistral', category: 'travail' },
  { src: imadCourse, alt: 'Imad en course', category: 'talents' },
  { src: terrasseNeige, alt: 'Terrasse sous la neige', category: 'campus' },
  { src: seminaireTeamGroupe, alt: 'Photo de groupe séminaire', category: 'seminaires' },
  { src: travailBinome, alt: 'Travail en binôme', category: 'travail' },
  { src: talentsPianoMains, alt: 'Mains au piano', category: 'talents' },
  { src: aboutStudentsJoy, alt: 'Joie des étudiants', category: 'campus' },
  { src: seminaireDetente, alt: 'Moment de détente', category: 'seminaires' },
  { src: hecEtudiants, alt: 'Étudiants HEC', category: 'travail' },
  { src: talentsCoursePodium, alt: 'Podium de course', category: 'talents' },
  { src: campusExteriorSunset, alt: 'Campus au coucher du soleil', category: 'campus' },
  { src: seminaireMilitaireCohesion, alt: 'Cohésion militaire', category: 'seminaires' },
  { src: coursTableauWeid, alt: 'Tableau WeiD', category: 'travail' },
  { src: campusPiano, alt: 'Piano au campus', category: 'talents' },
  { src: campusRunning, alt: 'Course matinale', category: 'campus' },
  { src: seminaireOutdoorObstacle, alt: 'Parcours d\'obstacles', category: 'seminaires' },
  { src: groupeInsepTravail, alt: 'Groupe INSEP travail', category: 'travail' },
  { src: talentsCourseDepart, alt: 'Départ de course', category: 'talents' },
  { src: agoraPianoVide, alt: 'L\'Agora avec le piano', category: 'campus' },
  { src: seminaireLouvreEchange, alt: 'Échange au Louvre', category: 'seminaires' },
  { src: etudianteSourire, alt: 'Étudiante souriante', category: 'travail' },
  { src: talentsKayakSlalom2, alt: 'Kayak slalom action', category: 'talents' },
  { src: campusSport1, alt: 'Sport collectif', category: 'campus' },
  { src: seminaireGroupeForet, alt: 'Groupe en forêt', category: 'seminaires' },
  { src: coursEncadrement, alt: 'Encadrement', category: 'travail' },
  { src: talentsEquestre2, alt: 'Équitation dressage', category: 'talents' },
  { src: weidStudentsGroup, alt: 'Groupe d\'étudiants WeiD', category: 'campus' },
  { src: seminairePriseParole, alt: 'Prise de parole', category: 'seminaires' },
  { src: campusStudyRoom, alt: 'Salle d\'étude', category: 'travail' },
  { src: talentsPianoProfil, alt: 'Pianiste de profil', category: 'talents' },
  { src: campusFootball, alt: 'Football', category: 'campus' },
  { src: seminaireEntraideStructure, alt: 'Entraide structure', category: 'seminaires' },
  { src: coursInsepEntraide, alt: 'Entraide en cours', category: 'travail' },
  { src: galleryStudy, alt: 'Étude', category: 'travail' },
  { src: hecIntervenant, alt: 'Intervenant HEC', category: 'travail' },
  { src: seminairePauseForet, alt: 'Pause en forêt', category: 'seminaires' },
  { src: tpElectricite1, alt: 'TP électricité - montage', category: 'travail' },
  { src: tpElectricite2, alt: 'TP électricité - oscilloscope', category: 'travail' },
  { src: tpElectricite3, alt: 'TP électricité - binôme', category: 'travail' },
  { src: tpElectricite4, alt: 'TP électricité - groupe', category: 'travail' },
  { src: tpElectricite5, alt: 'TP électricité - câblage', category: 'travail' },
  { src: tpElectricite6, alt: 'TP électricité - mesures', category: 'travail' },
  { src: tpElectricite7, alt: 'TP électricité - salle', category: 'travail' },
  { src: tpElectricite8, alt: 'TP électricité - générateur', category: 'travail' },
  { src: tpElectricite9, alt: 'TP électricité - collaboration', category: 'travail' },
];

const categories: { value: Category; label: string }[] = [
  { value: 'all', label: 'Toutes les photos' },
  { value: 'campus', label: 'Campus & Vie' },
  { value: 'seminaires', label: 'Séminaires' },
  { value: 'travail', label: 'Travail & Cours' },
  { value: 'talents', label: 'Sports & Arts' },
];

const Galerie = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

  useDocumentHead({
    title: 'Galerie photos — WeiD Education',
    description: "Découvrez la vie à WeiD en images : campus, salles de classe, vie étudiante, sport, concerts et événements. Plongez dans le quotidien de notre établissement à Paris 16e.",
    canonicalUrl: 'https://weid.education/galerie',
  });

  const filteredImages = selectedCategory === 'all'
    ? allImages 
    : allImages.filter(img => img.category === selectedCategory);

  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <PageHero
          title="Galerie"
          subtitle="Découvrez la vie à WeiD en images"
          images={[weidElevesDrone]}
          imagePositions={['center 70%']}
          centered
        />

        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-6">
            {/* Category filters */}
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === cat.value
                      ? 'bg-primary text-primary-foreground shadow-lg'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Photo count */}
            <p className="text-center text-muted-foreground mb-8">
              {filteredImages.length} photo{filteredImages.length > 1 ? 's' : ''}
            </p>

            {/* Gallery grid */}
            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
              {filteredImages.map((image, index) => (
                <motion.div
                  key={`${image.src}-${index}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.02 }}
                  className="break-inside-avoid mb-4"
                >
                  <div
                    className="relative rounded-xl overflow-hidden cursor-pointer group"
                    onClick={() => setSelectedImage(image)}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-white text-sm font-medium">{image.alt}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Lightbox */}
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="max-w-5xl p-0 bg-black/95 border-none">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
            {selectedImage && (
              <div className="flex items-center justify-center p-4">
                <img
                  src={selectedImage.src}
                  alt={selectedImage.alt}
                  className="max-h-[85vh] max-w-full object-contain rounded-lg"
                />
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </>
  );
};

export default Galerie;
