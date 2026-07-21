import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Download, FileText, BookOpen, CheckCircle } from 'lucide-react';

interface BrochureCTAProps {
  variant?: 'inline' | 'banner' | 'card';
  text?: string;
  program?: string;
}

const BrochureCTA = ({ variant = 'inline', text, program = 'prepa-scientifique' }: BrochureCTAProps) => {
  const href = `/brochure?program=${program}`;

  if (variant === 'banner') {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#1a2332] to-[#243447] border-l-4 border-amber-500">
          {/* Decorative background icon */}
          <BookOpen className="absolute right-8 top-1/2 -translate-y-1/2 w-32 h-32 text-white/[0.04] pointer-events-none hidden md:block" />
          <div className="container mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-5 relative z-10">
            <div className="flex items-center gap-4 text-white">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-amber-400" />
              </div>
              <p className="text-sm sm:text-base font-medium leading-snug max-w-md">
                {text || 'Retrouvez toutes les informations dans notre brochure détaillée'}
              </p>
            </div>
            <Link
              to={href}
              className="inline-flex items-center gap-2.5 bg-amber-500 text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-500/25 hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap text-sm"
            >
              <Download className="w-4 h-4" />
              Télécharger la brochure
            </Link>
          </div>
        </div>
      </motion.section>
    );
  }

  if (variant === 'card') {
    const items = [
      'Programme détaillé des filières MPSI, PCSI, MP, PC et PSI (dès 2028)',
      'Profils et parcours de nos professeurs d\'excellence',
      'Débouchés et résultats aux concours',
      'Modalités d\'admission et frais de scolarité',
    ];

    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="py-14"
      >
        <div className="container mx-auto px-4">
          <div className="relative max-w-3xl mx-auto bg-gradient-to-br from-[#1a2332] to-[#1e2d40] rounded-2xl p-8 md:p-12 overflow-hidden">
            {/* Decorative */}
            <BookOpen className="absolute -right-4 -bottom-4 w-40 h-40 text-white/[0.03] pointer-events-none" />
            <div className="relative z-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 flex items-center justify-center mx-auto mb-5">
                <FileText className="w-7 h-7 text-amber-400" />
              </div>
              <h3 className="text-xl md:text-2xl font-serif font-bold text-white mb-2">
                Toutes les informations dans notre{' '}
                <span className="text-amber-400">brochure</span>
              </h3>
              <p className="text-white/60 text-sm mb-6 max-w-lg mx-auto">
                {text || 'Téléchargez notre brochure complète pour tout savoir sur WeiD Prépa Scientifique.'}
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 text-left max-w-lg mx-auto mb-8">
                {items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-white/75 text-sm">
                    <CheckCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={href}
                className="inline-flex items-center gap-2.5 bg-amber-500 text-white px-9 py-4 rounded-xl font-semibold hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-500/25 hover:-translate-y-0.5 transition-all duration-300"
              >
                <Download className="w-5 h-5" />
                Télécharger notre brochure complète
              </Link>
            </div>
          </div>
        </div>
      </motion.section>
    );
  }

  // inline variant
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="py-8"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-border/60 flex flex-col sm:flex-row items-center gap-4 p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-3 flex-1">
            <FileText className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p className="text-sm font-medium text-[#1a2332]">
              {text || 'Brochure détaillée disponible en téléchargement'}
            </p>
          </div>
          <Link
            to={href}
            className="inline-flex items-center gap-2 bg-amber-500 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-amber-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap text-sm"
          >
            <Download className="w-4 h-4" />
            Télécharger
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default BrochureCTA;
