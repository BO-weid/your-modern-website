import { PageHero } from '@/components/PageHero';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import faqHero from '@/assets/faq-hero.jpg';
import { useMemo } from 'react';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateStaticFAQSchema, generateBreadcrumbSchema } from '@/lib/schemas';
import { useDocumentHead } from '@/hooks/useDocumentHead';

const faqItems = [
  {
    question: "Que puis-je faire pour accompagner mon enfant en classe préparatoire ?",
    answer: `La classe préparatoire impose une planification rigoureuse du travail personnel. Bien réalisée – ce que nous aidons chacun à faire chez WeiD car les métabolismes sont différents – cette planification permet aussi d'aménager du temps libre dont chaque étudiant doit profiter pleinement.

La bonne attitude dépend du caractère et de l'implication de votre enfant : certains auront besoin de ressentir une « pression » saine, d'autres de percevoir une confiance placée en eux. Si vous observez qu'ils respectent leur planning de travail, assurez-vous :
1. Que le téléphone et les réseaux sociaux soient en « off absolu » pendant le travail personnel
2. Qu'ils consacrent une vingtaine de minutes par jour à s'informer sur l'actualité économique et géopolitique
3. Que leur temps libre soit bien utilisé - work hard, play hard`
  },
  {
    question: "Que faire s'il travaille trop ou pas assez ?",
    answer: `Quand un étudiant commence à prendre plaisir à apprendre, c'est une victoire. « Le savoir triste est un savoir mort » disait Voltaire.

Tant qu'un étudiant n'a pas la sensation de travailler « trop » mais bien, et que son temps libre est bien utilisé, il le vit bien. Ce n'est pas à vous de décider s'il travaille « trop ». Il faut guetter les signes, pas les heures.

Si physiquement ou psychologiquement vous ressentez qu'il « flanche », c'est le moment d'échanger avec les professeurs. S'ils sont impliqués et attentifs, ces professeurs auront souvent pris les devants.`
  },
  {
    question: "Dois-je forcer mon enfant à faire une prépa ?",
    answer: `Chez WeiD, nous parlons plus d'étudiants que d'élèves. Élève vient du latin elevare (soulever). Étudiant vient de studere, qui ajoute une dimension : la volonté personnelle. On peut soulever quelqu'un contre son gré. On n'étudie pas contre son gré.

D'expérience, nous savons que ceux qui ont été forcés à faire une classe préparatoire échouent ou vivent une expérience malheureuse. La classe préparatoire doit être un moment d'éclosion et de prise de conscience qu'étudier est à la fois un investissement, une chance formidable et un enrichissement personnel.`
  },
  {
    question: "Bachelor ou Prépa ?",
    answer: `« Ce n'est pas le chemin qui est difficile, c'est le difficile qui est le chemin » écrit Kierkegaard. Oser l'exigence et l'effort, c'est envoyer un signal fort aux futurs employeurs.

L'accumulation des diplômes déprécie la valeur de chaque diplôme. Opter pour un concours difficile et la classe préparatoire est le meilleur moyen de lutter contre cette inflation des diplômes.

Il y a Bachelor et bachelor : opter pour un bachelor exigeant et ambitieux, approchant les exigences d'une bonne classe préparatoire, peut être pour certains un tremplin équilibré. C'est pourquoi WeiD sélectionne ses étudiants de Bachelor « Talents » sur les mêmes critères que pour ses classes préparatoires.`
  },
  {
    question: "La prépa n'est-elle pas une filière franco-française ?",
    answer: `Cette question n'a pas beaucoup de sens. En quoi disposer d'un bon bagage mathématique, de connaissances solides en philosophie, lettres, géopolitique, économie et une excellente maîtrise de deux langues vivantes serait franco-français ? C'est universel !

Si la prépa suivie était sérieuse, que les professeurs y étaient impliqués, les connaissances mais aussi l'état d'esprit au travail se ressentiront durant les entretiens de recrutement. En France comme à l'étranger.`
  },
  {
    question: "Quelles sont les matières enseignées en classe préparatoire ECG ?",
    answer: `Les Mathématiques : c'est l'occasion de vous confronter à la difficulté de l'abstraction, à l'effort de l'apprentissage de formules, à la rigueur méthodique du raisonnement. C'est un langage qui vous sera utile même sans en faire votre métier.

Les Humanités : Les Langues requièrent la maîtrise des règles de grammaire, d'un vocabulaire thématique précis, mais surtout la connaissance des collocations et des idées.

Les épreuves de Lettres et Philosophie portent sur un thème défini aux écrits. Ce n'est pas seulement votre culture générale qui est mise à l'épreuve, c'est aussi votre curiosité intellectuelle et votre dextérité argumentative.

Les épreuves d'Économie, Sociologie, Histoire supposent une bonne connaissance historique, des auteurs importants, des concepts et des politiques mises en place.`
  },
  {
    question: "Que sont les khôlles (ou colles) ?",
    answer: `Les khôlles sont essentielles en classes préparatoires. Il s'agit d'oraux d'une vingtaine de minutes, au nombre de 3 par semaine dans les bonnes classes préparatoires.

Triple objectif : vérifier le sérieux du travail, maintenir les étudiants en tension tout au long de l'année, et les soumettre à une pression efficace pour qu'ils apprennent à gérer leur stress et améliorent leur aptitude à expliquer et convaincre.

Les khôlles forgent les esprits. Elles ne sont pas seulement une préparation aux oraux du concours, elles sont utiles dans la vie professionnelle.`
  },
  {
    question: "Quelles sont les spécificités des professeurs en classe préparatoire ?",
    answer: `Un cours est un cours, pas un exercice de démocratie participative. Il y a un temps pour écouter, se questionner et apprendre. Un temps du sérieux sur le fond.

Il faut « prendre ce qu'on fait au sérieux sans se prendre au sérieux », disait Clint Eastwood. À la différence de l'Université, la classe préparatoire encadre davantage et exige davantage.

Le travail d'un professeur est aussi de « donner envie ». L'effort peut être et doit être source de plaisir. Chaque sportif le sait.`
  },
  {
    question: "Comment préparer l'entrée en prépa ?",
    answer: `Quelques conseils essentiels :
1. Disposer d'un dictionnaire et ne jamais accepter d'entendre parler d'une notion sans en connaître le sens commun
2. Apprendre que les sources fiables (Robert, Collins) ont plus de valeur que certaines définitions sur internet
3. Le smartphone doit être absolument en silencieux pendant le temps de travail
4. Lire des romans, essais, journaux - enrichir son vocabulaire et se confronter à d'autres idées
5. Tout faire à fond : quand on travaille, on est « dedans », quand on ne travaille pas aussi`
  },
  {
    question: "Doit-on faire confiance aux chiffres d'intégration publiés ?",
    answer: `Certains restaurants se notent eux-mêmes sur internet... Je pourrais à nouveau m'en tenir là.

Demandez aux classes préparatoires combien ils seront par classe à l'avance. Demandez à vos enfants combien ils sont par classe à la rentrée. Do your homework comme disent les anglais.

L'engagement de WeiD de ce point de vue est clair. L'éducation a besoin d'exigence et de transparence. Que des parents et des étudiants qui investissent le fassent informés, pas trompés par des chiffres.`
  },
  {
    question: "Pourquoi parle-t-on de « Parisiennes » ?",
    answer: `HEC, l'ESSEC et l'ESCP sont celles qui recrutent les étudiants ayant obtenu les meilleurs résultats au concours commun (BCE). Ce n'est pas parce qu'elles sont parisiennes qu'elles sont meilleures - elles recrutent simplement les étudiants ayant le plus de points.

Dès lors, ne pas viser une « parisienne » n'a aucun sens. Il n'y a là rien d'élitiste. Il faut au moins essayer. Ne pas avoir de parisienne n'est cependant pas forcément un échec. C'est le jeu du concours.

Si vous êtes passés par une bonne classe préparatoire et n'avez pas oublié ce que vous y avez appris, c'est un handicap que vous compenserez vite.`
  },
  {
    question: "La prépa : méritocratie et élitisme ?",
    answer: `Comment définissez-vous la méritocratie ? S'il s'agit de desserrer le lien entre origine sociale et chances d'étudier tout en resserrant le lien entre l'acquisition de connaissances et la position sociale finale, contesterez-vous le fait que la méritocratie soit souhaitable ?

La propriété de connaissances s'est substituée à la propriété de titres et de terres pour élever les chances d'accès à des revenus et positions sociales plus désirables. C'est le contraire de l'aristocratie.`
  }
];

const FAQ = () => {
  useDocumentHead({
    title: 'FAQ \u2014 Questions Fr\u00e9quentes | WeiD Education, pr\u00e9pa priv\u00e9e',
    description: 'Retrouvez les r\u00e9ponses aux questions fr\u00e9quentes sur les classes pr\u00e9paratoires WeiD Education : admissions, tarifs, programmes, m\u00e9thodes p\u00e9dagogiques et r\u00e9sultats.',
    canonicalUrl: 'https://weid.education/faq',
  });

  const faqSchema = useMemo(() => {
    return generateStaticFAQSchema(faqItems);
  }, []);

  const breadcrumbSchema = useMemo(() => {
    return generateBreadcrumbSchema([
      { name: 'Accueil', url: 'https://weid.education' },
      { name: 'FAQ', url: 'https://weid.education/faq' }
    ]);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SchemaJsonLd schema={faqSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
      <Navbar />
      
      <PageHero
        title="FAQ"
        titleHighlight="Prépa ECG"
        subtitle="Renseigner, enseigner"
        description="Toutes les réponses à vos questions sur la classe préparatoire et l'accompagnement WeiD."
        images={[faqHero]}
        imagePositions={['center 25%']}
        primaryAction={{
          label: "Nous contacter",
          href: "/contact"
        }}
      />

      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-6 max-w-4xl">
          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="bg-navy-deep border border-navy-deep/20 rounded-lg px-6"
              >
                <AccordionTrigger className="text-left font-serif text-lg hover:no-underline text-white">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-white/70 whitespace-pre-line leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-serif font-bold mb-4">
            Vous avez d'autres questions ?
          </h2>
          <p className="text-foreground/70 mb-8 max-w-2xl mx-auto">
            Notre équipe est à votre disposition pour répondre à toutes vos interrogations sur nos formations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link to="/contact">Nous contacter</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/portes-ouvertes">Journées Portes Ouvertes</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQ;
