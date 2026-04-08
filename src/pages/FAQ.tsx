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
    question: "Que puis-je faire pour accompagner mon enfant en classe prÃÂ©paratoire ?",
    answer: `La classe prÃÂ©paratoire impose une planification rigoureuse du travail personnel. Bien rÃÂ©alisÃÂ©e Ã¢ÂÂ ce que nous aidons chacun ÃÂ  faire chez WeiD car les mÃÂ©tabolismes sont diffÃÂ©rents Ã¢ÂÂ cette planification permet aussi d'amÃÂ©nager du temps libre dont chaque ÃÂ©tudiant doit profiter pleinement.

La bonne attitude dÃÂ©pend du caractÃÂ¨re et de l'implication de votre enfant : certains auront besoin de ressentir une ÃÂ« pression ÃÂ» saine, d'autres de percevoir une confiance placÃÂ©e en eux. Si vous observez qu'ils respectent leur planning de travail, assurez-vous :
1. Que le tÃÂ©lÃÂ©phone et les rÃÂ©seaux sociaux soient en ÃÂ« off absolu ÃÂ» pendant le travail personnel
2. Qu'ils consacrent une vingtaine de minutes par jour ÃÂ  s'informer sur l'actualitÃÂ© ÃÂ©conomique et gÃÂ©opolitique
3. Que leur temps libre soit bien utilisÃÂ© - work hard, play hard`
  },
  {
    question: "Que faire s'il travaille trop ou pas assez ?",
    answer: `Quand un ÃÂ©tudiant commence ÃÂ  prendre plaisir ÃÂ  apprendre, c'est une victoire. ÃÂ« Le savoir triste est un savoir mort ÃÂ» disait Voltaire.

Tant qu'un ÃÂ©tudiant n'a pas la sensation de travailler ÃÂ« trop ÃÂ» mais bien, et que son temps libre est bien utilisÃÂ©, il le vit bien. Ce n'est pas ÃÂ  vous de dÃÂ©cider s'il travaille ÃÂ« trop ÃÂ». Il faut guetter les signes, pas les heures.

Si physiquement ou psychologiquement vous ressentez qu'il ÃÂ« flanche ÃÂ», c'est le moment d'ÃÂ©changer avec les professeurs. S'ils sont impliquÃÂ©s et attentifs, ces professeurs auront souvent pris les devants.`
  },
  {
    question: "Dois-je forcer mon enfant ÃÂ  faire une prÃÂ©pa ?",
    answer: `Chez WeiD, nous parlons plus d'ÃÂ©tudiants que d'ÃÂ©lÃÂ¨ves. ÃÂlÃÂ¨ve vient du latin elevare (soulever). ÃÂtudiant vient de studere, qui ajoute une dimension : la volontÃÂ© personnelle. On peut soulever quelqu'un contre son grÃÂ©. On n'ÃÂ©tudie pas contre son grÃÂ©.

D'expÃÂ©rience, nous savons que ceux qui ont ÃÂ©tÃÂ© forcÃÂ©s ÃÂ  faire une classe prÃÂ©paratoire ÃÂ©chouent ou vivent une expÃÂ©rience malheureuse. La classe prÃÂ©paratoire doit ÃÂªtre un moment d'ÃÂ©closion et de prise de conscience qu'ÃÂ©tudier est ÃÂ  la fois un investissement, une chance formidable et un enrichissement personnel.`
  },
  {
    question: "Bachelor ou PrÃÂ©pa ?",
    answer: `ÃÂ« Ce n'est pas le chemin qui est difficile, c'est le difficile qui est le chemin ÃÂ» ÃÂ©crit Kierkegaard. Oser l'exigence et l'effort, c'est envoyer un signal fort aux futurs employeurs.

L'accumulation des diplÃÂ´mes dÃÂ©prÃÂ©cie la valeur de chaque diplÃÂ´me. Opter pour un concours difficile et la classe prÃÂ©paratoire est le meilleur moyen de lutter contre cette inflation des diplÃÂ´mes.

Il y a Bachelor et bachelor : opter pour un bachelor exigeant et ambitieux, approchant les exigences d'une bonne classe prÃÂ©paratoire, peut ÃÂªtre pour certains un tremplin ÃÂ©quilibrÃÂ©. C'est pourquoi WeiD sÃÂ©lectionne ses ÃÂ©tudiants de Bachelor ÃÂ« Talents ÃÂ» sur les mÃÂªmes critÃÂ¨res que pour ses classes prÃÂ©paratoires.`
  },
  {
    question: "La prÃÂ©pa n'est-elle pas une filiÃÂ¨re franco-franÃÂ§aise ?",
    answer: `Cette question n'a pas beaucoup de sens. En quoi disposer d'un bon bagage mathÃÂ©matique, de connaissances solides en philosophie, lettres, gÃÂ©opolitique, ÃÂ©conomie et une excellente maÃÂ®trise de deux langues vivantes serait franco-franÃÂ§ais ? C'est universel !

Si la prÃÂ©pa suivie ÃÂ©tait sÃÂ©rieuse, que les professeurs y ÃÂ©taient impliquÃÂ©s, les connaissances mais aussi l'ÃÂ©tat d'esprit au travail se ressentiront durant les entretiens de recrutement. En France comme ÃÂ  l'ÃÂ©tranger.`
  },
  {
    question: "Quelles sont les matiÃÂ¨res enseignÃÂ©es en classe prÃÂ©paratoire ECG ?",
    answer: `Les MathÃÂ©matiques : c'est l'occasion de vous confronter ÃÂ  la difficultÃÂ© de l'abstraction, ÃÂ  l'effort de l'apprentissage de formules, ÃÂ  la rigueur mÃÂ©thodique du raisonnement. C'est un langage qui vous sera utile mÃÂªme sans en faire votre mÃÂ©tier.

Les HumanitÃÂ©s : Les Langues requiÃÂ¨rent la maÃÂ®trise des rÃÂ¨gles de grammaire, d'un vocabulaire thÃÂ©matique prÃÂ©cis, mais surtout la connaissance des collocations et des idÃÂ©es.

Les ÃÂ©preuves de Lettres et Philosophie portent sur un thÃÂ¨me dÃÂ©fini aux ÃÂ©crits. Ce n'est pas seulement votre culture gÃÂ©nÃÂ©rale qui est mise ÃÂ  l'ÃÂ©preuve, c'est aussi votre curiositÃÂ© intellectuelle et votre dextÃÂ©ritÃÂ© argumentative.

Les ÃÂ©preuves d'ÃÂconomie, Sociologie, Histoire supposent une bonne connaissance historique, des auteurs importants, des concepts et des politiques mises en place.`
  },
  {
    question: "Que sont les khÃÂ´lles (ou colles) ?",
    answer: `Les khÃÂ´lles sont essentielles en classes prÃÂ©paratoires. Il s'agit d'oraux d'une vingtaine de minutes, au nombre de 3 par semaine dans les bonnes classes prÃÂ©paratoires.

Triple objectif : vÃÂ©rifier le sÃÂ©rieux du travail, maintenir les ÃÂ©tudiants en tension tout au long de l'annÃÂ©e, et les soumettre ÃÂ  une pression efficace pour qu'ils apprennent ÃÂ  gÃÂ©rer leur stress et amÃÂ©liorent leur aptitude ÃÂ  expliquer et convaincre.

Les khÃÂ´lles forgent les esprits. Elles ne sont pas seulement une prÃÂ©paration aux oraux du concours, elles sont utiles dans la vie professionnelle.`
  },
  {
    question: "Quelles sont les spÃÂ©cificitÃÂ©s des professeurs en classe prÃÂ©paratoire ?",
    answer: `Un cours est un cours, pas un exercice de dÃÂ©mocratie participative. Il y a un temps pour ÃÂ©couter, se questionner et apprendre. Un temps du sÃÂ©rieux sur le fond.

Il faut ÃÂ« prendre ce qu'on fait au sÃÂ©rieux sans se prendre au sÃÂ©rieux ÃÂ», disait Clint Eastwood. ÃÂ la diffÃÂ©rence de l'UniversitÃÂ©, la classe prÃÂ©paratoire encadre davantage et exige davantage.

Le travail d'un professeur est aussi de ÃÂ« donner envie ÃÂ». L'effort peut ÃÂªtre et doit ÃÂªtre source de plaisir. Chaque sportif le sait.`
  },
  {
    question: "Comment prÃÂ©parer l'entrÃÂ©e en prÃÂ©pa ?",
    answer: `Quelques conseils essentiels :
1. Disposer d'un dictionnaire et ne jamais accepter d'entendre parler d'une notion sans en connaÃÂ®tre le sens commun
2. Apprendre que les sources fiables (Robert, Collins) ont plus de valeur que certaines dÃÂ©finitions sur internet
3. Le smartphone doit ÃÂªtre absolument en silencieux pendant le temps de travail
4. Lire des romans, essais, journaux - enrichir son vocabulaire et se confronter ÃÂ  d'autres idÃÂ©es
5. Tout faire ÃÂ  fond : quand on travaille, on est ÃÂ« dedans ÃÂ», quand on ne travaille pas aussi`
  },
  {
    question: "Doit-on faire confiance aux chiffres d'intÃÂ©gration publiÃÂ©s ?",
    answer: `Certains restaurants se notent eux-mÃÂªmes sur internet... Je pourrais ÃÂ  nouveau m'en tenir lÃÂ .

Demandez aux classes prÃÂ©paratoires combien ils seront par classe ÃÂ  l'avance. Demandez ÃÂ  vos enfants combien ils sont par classe ÃÂ  la rentrÃÂ©e. Do your homework comme disent les anglais.

L'engagement de WeiD de ce point de vue est clair. L'ÃÂ©ducation a besoin d'exigence et de transparence. Que des parents et des ÃÂ©tudiants qui investissent le fassent informÃÂ©s, pas trompÃÂ©s par des chiffres.`
  },
  {
    question: "Pourquoi parle-t-on de ÃÂ« Parisiennes ÃÂ» ?",
    answer: `HEC, l'ESSEC et l'ESCP sont celles qui recrutent les ÃÂ©tudiants ayant obtenu les meilleurs rÃÂ©sultats au concours commun (BCE). Ce n'est pas parce qu'elles sont parisiennes qu'elles sont meilleures - elles recrutent simplement les ÃÂ©tudiants ayant le plus de points.

DÃÂ¨s lors, ne pas viser une ÃÂ« parisienne ÃÂ» n'a aucun sens. Il n'y a lÃÂ  rien d'ÃÂ©litiste. Il faut au moins essayer. Ne pas avoir de parisienne n'est cependant pas forcÃÂ©ment un ÃÂ©chec. C'est le jeu du concours.

Si vous ÃÂªtes passÃÂ©s par une bonne classe prÃÂ©paratoire et n'avez pas oubliÃÂ© ce que vous y avez appris, c'est un handicap que vous compenserez vite.`
  },
  {
    question: "La prÃÂ©pa : mÃÂ©ritocratie et ÃÂ©litisme ?",
    answer: `Comment dÃÂ©finissez-vous la mÃÂ©ritocratie ? S'il s'agit de desserrer le lien entre origine sociale et chances d'ÃÂ©tudier tout en resserrant le lien entre l'acquisition de connaissances et la position sociale finale, contesterez-vous le fait que la mÃÂ©ritocratie soit souhaitable ?

La propriÃÂ©tÃÂ© de connaissances s'est substituÃÂ©e ÃÂ  la propriÃÂ©tÃÂ© de titres et de terres pour ÃÂ©lever les chances d'accÃÂ¨s ÃÂ  des revenus et positions sociales plus dÃÂ©sirables. C'est le contraire de l'aristocratie.`
  }
];

const FAQ = () => {
  useDocumentHead({
    title: 'FAQ \u2014 Questions Fr\u00e9quentes | WeiD Education',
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
        titleHighlight="PrÃÂ©pa ECG"
        subtitle="Renseigner, enseigner"
        description="Toutes les rÃÂ©ponses ÃÂ  vos questions sur la classe prÃÂ©paratoire et l'accompagnement WeiD."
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
            Notre ÃÂ©quipe est ÃÂ  votre disposition pour rÃÂ©pondre ÃÂ  toutes vos interrogations sur nos formations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link to="/contact">Nous contacter</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/portes-ouvertes">JournÃÂ©es Portes Ouvertes</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FAQ;
