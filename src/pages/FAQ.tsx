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

const faqItems = [
  {
    question: "Que puis-je faire pour accompagner mon enfant en classe prÃ©paratoire ?",
    answer: `La classe prÃ©paratoire impose une planification rigoureuse du travail personnel. Bien rÃ©alisÃ©e â ce que nous aidons chacun Ã  faire chez WeiD car les mÃ©tabolismes sont diffÃ©rents â cette planification permet aussi d'amÃ©nager du temps libre dont chaque Ã©tudiant doit profiter pleinement.

La bonne attitude dÃ©pend du caractÃ¨re et de l'implication de votre enfant : certains auront besoin de ressentir une Â« pression Â» saine, d'autres de percevoir une confiance placÃ©e en eux. Si vous observez qu'ils respectent leur planning de travail, assurez-vous :
1. Que le tÃ©lÃ©phone et les rÃ©seaux sociaux soient en Â« off absolu Â» pendant le travail personnel
2. Qu'ils consacrent une vingtaine de minutes par jour Ã  s'informer sur l'actualitÃ© Ã©conomique et gÃ©opolitique
3. Que leur temps libre soit bien utilisÃ© - work hard, play hard`
  },
  {
    question: "Que faire s'il travaille trop ou pas assez ?",
    answer: `Quand un Ã©tudiant commence Ã  prendre plaisir Ã  apprendre, c'est une victoire. Â« Le savoir triste est un savoir mort Â» disait Voltaire.

Tant qu'un Ã©tudiant n'a pas la sensation de travailler Â« trop Â» mais bien, et que son temps libre est bien utilisÃ©, il le vit bien. Ce n'est pas Ã  vous de dÃ©cider s'il travaille Â« trop Â». Il faut guetter les signes, pas les heures.

Si physiquement ou psychologiquement vous ressentez qu'il Â« flanche Â», c'est le moment d'Ã©changer avec les professeurs. S'ils sont impliquÃ©s et attentifs, ces professeurs auront souvent pris les devants.`
  },
  {
    question: "Dois-je forcer mon enfant Ã  faire une prÃ©pa ?",
    answer: `Chez WeiD, nous parlons plus d'Ã©tudiants que d'Ã©lÃ¨ves. ÃlÃ¨ve vient du latin elevare (soulever). Ãtudiant vient de studere, qui ajoute une dimension : la volontÃ© personnelle. On peut soulever quelqu'un contre son grÃ©. On n'Ã©tudie pas contre son grÃ©.

D'expÃ©rience, nous savons que ceux qui ont Ã©tÃ© forcÃ©s Ã  faire une classe prÃ©paratoire Ã©chouent ou vivent une expÃ©rience malheureuse. La classe prÃ©paratoire doit Ãªtre un moment d'Ã©closion et de prise de conscience qu'Ã©tudier est Ã  la fois un investissement, une chance formidable et un enrichissement personnel.`
  },
  {
    question: "Bachelor ou PrÃ©pa ?",
    answer: `Â« Ce n'est pas le chemin qui est difficile, c'est le difficile qui est le chemin Â» Ã©crit Kierkegaard. Oser l'exigence et l'effort, c'est envoyer un signal fort aux futurs employeurs.

L'accumulation des diplÃ´mes dÃ©prÃ©cie la valeur de chaque diplÃ´me. Opter pour un concours difficile et la classe prÃ©paratoire est le meilleur moyen de lutter contre cette inflation des diplÃ´mes.

Il y a Bachelor et bachelor : opter pour un bachelor exigeant et ambitieux, approchant les exigences d'une bonne classe prÃ©paratoire, peut Ãªtre pour certains un tremplin Ã©quilibrÃ©. C'est pourquoi WeiD sÃ©lectionne ses Ã©tudiants de Bachelor Â« Talents Â» sur les mÃªmes critÃ¨res que pour ses classes prÃ©paratoires.`
  },
  {
    question: "La prÃ©pa n'est-elle pas une filiÃ¨re franco-franÃ§aise ?",
    answer: `Cette question n'a pas beaucoup de sens. En quoi disposer d'un bon bagage mathÃ©matique, de connaissances solides en philosophie, lettres, gÃ©opolitique, Ã©conomie et une excellente maÃ®trise de deux langues vivantes serait franco-franÃ§ais ? C'est universel !

Si la prÃ©pa suivie Ã©tait sÃ©rieuse, que les professeurs y Ã©taient impliquÃ©s, les connaissances mais aussi l'Ã©tat d'esprit au travail se ressentiront durant les entretiens de recrutement. En France comme Ã  l'Ã©tranger.`
  },
  {
    question: "Quelles sont les matiÃ¨res enseignÃ©es en classe prÃ©paratoire ECG ?",
    answer: `Les MathÃ©matiques : c'est l'occasion de vous confronter Ã  la difficultÃ© de l'abstraction, Ã  l'effort de l'apprentissage de formules, Ã  la rigueur mÃ©thodique du raisonnement. C'est un langage qui vous sera utile mÃªme sans en faire votre mÃ©tier.

Les HumanitÃ©s : Les Langues requiÃ¨rent la maÃ®trise des rÃ¨gles de grammaire, d'un vocabulaire thÃ©matique prÃ©cis, mais surtout la connaissance des collocations et des idÃ©es.

Les Ã©preuves de Lettres et Philosophie portent sur un thÃ¨me dÃ©fini aux Ã©crits. Ce n'est pas seulement votre culture gÃ©nÃ©rale qui est mise Ã  l'Ã©preuve, c'est aussi votre curiositÃ© intellectuelle et votre dextÃ©ritÃ© argumentative.

Les Ã©preuves d'Ãconomie, Sociologie, Histoire supposent une bonne connaissance historique, des auteurs importants, des concepts et des politiques mises en place.`
  },
  {
    question: "Que sont les khÃ´lles (ou colles) ?",
    answer: `Les khÃ´lles sont essentielles en classes prÃ©paratoires. Il s'agit d'oraux d'une vingtaine de minutes, au nombre de 3 par semaine dans les bonnes classes prÃ©paratoires.

Triple objectif : vÃ©rifier le sÃ©rieux du travail, maintenir les Ã©tudiants en tension tout au long de l'annÃ©e, et les soumettre Ã  une pression efficace pour qu'ils apprennent Ã  gÃ©rer leur stress et amÃ©liorent leur aptitude Ã  expliquer et convaincre.

Les khÃ´lles forgent les esprits. Elles ne sont pas seulement une prÃ©paration aux oraux du concours, elles sont utiles dans la vie professionnelle.`
  },
  {
    question: "Quelles sont les spÃ©cificitÃ©s des professeurs en classe prÃ©paratoire ?",
    answer: `Un cours est un cours, pas un exercice de dÃ©mocratie participative. Il y a un temps pour Ã©couter, se questionner et apprendre. Un temps du sÃ©rieux sur le fond.

Il faut Â« prendre ce qu'on fait au sÃ©rieux sans se prendre au sÃ©rieux Â», disait Clint Eastwood. Ã la diffÃ©rence de l'UniversitÃ©, la classe prÃ©paratoire encadre davantage et exige davantage.

Le travail d'un professeur est aussi de Â« donner envie Â». L'effort peut Ãªtre et doit Ãªtre source de plaisir. Chaque sportif le sait.`
  },
  {
    question: "Comment prÃ©parer l'entrÃ©e en prÃ©pa ?",
    answer: `Quelques conseils essentiels :
1. Disposer d'un dictionnaire et ne jamais accepter d'entendre parler d'une notion sans en connaÃ®tre le sens commun
2. Apprendre que les sources fiables (Robert, Collins) ont plus de valeur que certaines dÃ©finitions sur internet
3. Le smartphone doit Ãªtre absolument en silencieux pendant le temps de travail
4. Lire des romans, essais, journaux - enrichir son vocabulaire et se confronter Ã  d'autres idÃ©es
5. Tout faire Ã  fond : quand on travaille, on est Â« dedans Â», quand on ne travaille pas aussi`
  },
  {
    question: "Doit-on faire confiance aux chiffres d'intÃ©gration publiÃ©s ?",
    answer: `Certains restaurants se notent eux-mÃªmes sur internet... Je pourrais Ã  nouveau m'en tenir lÃ .

Demandez aux classes prÃ©paratoires combien ils seront par classe Ã  l'avance. Demandez Ã  vos enfants combien ils sont par classe Ã  la rentrÃ©e. Do your homework comme disent les anglais.

L'engagement de WeiD de ce point de vue est clair. L'Ã©ducation a besoin d'exigence et de transparence. Que des parents et des Ã©tudiants qui investissent le fassent informÃ©s, pas trompÃ©s par des chiffres.`
  },
  {
    question: "Pourquoi parle-t-on de Â« Parisiennes Â» ?",
    answer: `HEC, l'ESSEC et l'ESCP sont celles qui recrutent les Ã©tudiants ayant obtenu les meilleurs rÃ©sultats au concours commun (BCE). Ce n'est pas parce qu'elles sont parisiennes qu'elles sont meilleures - elles recrutent simplement les Ã©tudiants ayant le plus de points.

DÃ¨s lors, ne pas viser une Â« parisienne Â» n'a aucun sens. Il n'y a lÃ  rien d'Ã©litiste. Il faut au moins essayer. Ne pas avoir de parisienne n'est cependant pas forcÃ©ment un Ã©chec. C'est le jeu du concours.

Si vous Ãªtes passÃ©s par une bonne classe prÃ©paratoire et n'avez pas oubliÃ© ce que vous y avez appris, c'est un handicap que vous compenserez vite.`
  },
  {
    question: "La prÃ©pa : mÃ©ritocratie et Ã©litisme ?",
    answer: `Comment dÃ©finissez-vous la mÃ©ritocratie ? S'il s'agit de desserrer le lien entre origine sociale et chances d'Ã©tudier tout en resserrant le lien entre l'acquisition de connaissances et la position sociale finale, contesterez-vous le fait que la mÃ©ritocratie soit souhaitable ?

La propriÃ©tÃ© de connaissances s'est substituÃ©e Ã  la propriÃ©tÃ© de titres et de terres pour Ã©lever les chances d'accÃ¨s Ã  des revenus et positions sociales plus dÃ©sirables. C'est le contraire de l'aristocratie.`
  }
];

const FAQ = () => {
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
        titleHighlight="PrÃ©pa ECG"
        subtitle="Renseigner, enseigner"
        description="Toutes les rÃ©ponses Ã  vos questions sur la classe prÃ©paratoire et l'accompagnement WeiD."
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
            Notre Ã©quipe est Ã  votre disposition pour rÃ©pondre Ã  toutes vos interrogations sur nos formations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link to="/contact">Nous contacter</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/portes-ouvertes">JournÃ©es Portes Ouvertes</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQ;
