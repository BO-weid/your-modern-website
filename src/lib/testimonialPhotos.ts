// Mapping des photos de témoignages locales vers les noms dans la base de données
// Les photos sont stockées localement dans src/assets/ et référencées par nom

import benjaminMephonPhoto from '@/assets/testimonial-benjamin-mephon.png';
import adrienHajeriPhoto from '@/assets/testimonial-adrien-hajeri.png';
import jeanneFévrierPhoto from '@/assets/testimonial-jeanne-fevrier.png';
import christopheStenerPhoto from '@/assets/testimonial-christophe-stener.png';
import sophieAurantPhoto from '@/assets/testimonial-sophie-aurant.png';
import christopheSimondPhoto from '@/assets/testimonial-christophe-simond.png';
import thierryLouzierPhoto from '@/assets/testimonial-thierry-louzier.png';
import samanthaCabarrusPhoto from '@/assets/testimonial-samantha-cabarrus.png';
import jaimeCarneiroPhoto from '@/assets/testimonial-jaime-carneiro.png';
import lazareHochetRaabPhoto from '@/assets/testimonial-lazare-hochet-raab.png';
import romanBlanchardPhoto from '@/assets/testimonial-roman-blanchard.png';

// Mapping par nom complet (prénom + nom)
export const testimonialPhotosMap: Record<string, string> = {
  'Benjamin Mephon': benjaminMephonPhoto,
  'Adrien Hajeri': adrienHajeriPhoto,
  'Jeanne Février': jeanneFévrierPhoto,
  'Christophe Stener': christopheStenerPhoto,
  'Sophie Aurant': sophieAurantPhoto,
  'Christophe Simond': christopheSimondPhoto,
  'Thierry Louzier': thierryLouzierPhoto,
  'Samantha Cabarrus': samanthaCabarrusPhoto,
  'Jaime Carneiro': jaimeCarneiroPhoto,
  'Lazare Hochet-Raab': lazareHochetRaabPhoto,
  'Roman Blanchard': romanBlanchardPhoto,
  'Román Blanchard': romanBlanchardPhoto,
};

// Fonction utilitaire pour obtenir la photo d'un témoignage
export const getTestimonialPhoto = (firstName: string, lastName: string): string | null => {
  const fullName = `${firstName} ${lastName}`;
  return testimonialPhotosMap[fullName] || null;
};
