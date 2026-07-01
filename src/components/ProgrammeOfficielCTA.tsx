import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, CheckCircle, Loader2, Sparkles, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';
import { STUDENT_LEVEL_OPTIONS } from '@/lib/studentLevelOptions';
import { schoolYearLabel } from '@/lib/niveauActuel';


type ProgramType = 'mpsi' | 'ecg';

interface ProgrammeOfficielCTAProps {
  variant?: 'default' | 'compact' | 'button';
  program?: ProgramType;
  className?: string;
  buttonLink?: string;
}

const programConfig: Record<ProgramType, { title: string; apiProgram: string; description: string; shortTitle: string }> = {
  mpsi: {
    title: 'Programme officiel MPSI',
    shortTitle: 'MPSI',
    apiProgram: 'programme-officiel-mpsi',
    description: 'Le programme complet de mathématiques, physique, chimie et informatique tel que défini par le Ministère.',
  },
  ecg: {
    title: 'Programme officiel ECG',
    shortTitle: 'ECG',
    apiProgram: 'programme-officiel-ecg',
    description: 'Le programme complet d\'économie, géopolitique, mathématiques et culture générale.',
  },
};

export const ProgrammeOfficielCTA = ({ variant = 'default', program = 'mpsi', className = '', buttonLink }: ProgrammeOfficielCTAProps) => {
  const config = programConfig[program];
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    student_level: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.first_name || !formData.last_name || !formData.email || !formData.phone || !formData.student_level) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs, dont le niveau d'études.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('send-brochure', {
        body: {
          ...formData,
          program: config.apiProgram,
          // Niveau déclaré → interactions.student_level ET contacts.classe (badge CRM).
          classe: formData.student_level,
        },
      });

      if (error) throw error;

      setIsSuccess(true);
      toast({
        title: "Programme envoyé !",
        description: `Consultez votre boîte mail pour télécharger le ${config.title}.`,
      });
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: "Erreur",
        description: error.message || "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`relative overflow-hidden rounded-2xl p-8 text-center ${className}`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-amber-600" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="relative z-10">
          <div className="w-20 h-20 mx-auto rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-6 ring-4 ring-white/30">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-white mb-3">
            Programme envoyé !
          </h3>
          <p className="text-white/90 mb-6 max-w-sm mx-auto">
            Consultez votre boîte mail pour accéder au {config.title} complet.
          </p>
          <Button
            variant="secondary"
            className="rounded-full bg-white text-primary hover:bg-white/90 font-semibold"
            onClick={() => {
              setIsSuccess(false);
              setFormData({ first_name: '', last_name: '', email: '', phone: '', student_level: '' });
            }}
          >
            Demander pour un autre email
          </Button>
        </div>
      </motion.div>
    );
  }

  // Button variant - just a simple centered CTA button
  if (variant === 'button') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`flex justify-center ${className}`}
      >
        <Button 
          className="rounded-full bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-white font-semibold shadow-lg shadow-primary/30 px-8"
          size="lg"
          asChild
        >
          <Link to={buttonLink || `/formations/prepa-${program}/programme-officiel`}>
            <Download className="w-4 h-4 mr-2" />
            Recevoir le programme officiel
          </Link>
        </Button>
      </motion.div>
    );
  }

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={`relative overflow-hidden rounded-2xl ${className}`}
      >
        {/* Background gradient premium */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        {/* Accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-amber-500 to-primary" />
        
        <div className="relative z-10 p-6 md:p-8">
          <div className="flex flex-col lg:flex-row items-center gap-6">
            {/* Left side - Info */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <div className="relative">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center shadow-lg shadow-primary/30">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center ring-2 ring-slate-900">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-serif font-bold text-white text-lg">Programme officiel {config.shortTitle}</h3>
                  <span className="bg-green-500/20 text-green-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Gratuit
                  </span>
                </div>
                <p className="text-sm text-slate-400">Recevez-le instantanément par email</p>
              </div>
            </div>
            
            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-3 flex-1 w-full">
              <Input
                type="text"
                placeholder="Prénom"
                value={formData.first_name}
                onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                className="flex-1 min-w-0 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-primary focus:ring-primary/30"
                required
              />
              <Input
                type="text"
                placeholder="Nom"
                value={formData.last_name}
                onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                className="flex-1 min-w-0 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-primary focus:ring-primary/30"
                required
              />
              <Input
                type="tel"
                placeholder="Téléphone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                className="flex-1 min-w-0 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-primary focus:ring-primary/30"
                required
              />
              <Input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="flex-1 min-w-0 bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-primary focus:ring-primary/30"
                required
              />
              <select
                value={formData.student_level}
                onChange={(e) => setFormData(prev => ({ ...prev, student_level: e.target.value }))}
                required
                aria-label="Niveau d'études de l'élève"
                className="flex-1 min-w-0 h-10 rounded-md px-3 text-sm bg-white/10 border border-white/20 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30"
              >
                <option value="" disabled className="text-slate-900">Niveau d'études en {schoolYearLabel()}</option>
                {STUDENT_LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="text-slate-900">{opt.label}</option>
                ))}
              </select>
              <Button
                type="submit"
                disabled={isLoading}
                className="rounded-full whitespace-nowrap bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-white font-semibold shadow-lg shadow-primary/30 px-6"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Recevoir
                  </>
                )}
              </Button>
            </form>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`relative overflow-hidden rounded-3xl ${className}`}
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
      
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl" />
      
      {/* Accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
      
      <div className="relative z-10 p-8 md:p-12">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          {/* Left side - Content */}
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center shadow-xl shadow-primary/30">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center ring-2 ring-slate-900">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="bg-green-500/20 text-green-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider w-fit">
                  100% Gratuit
                </span>
                <span className="text-slate-400 text-sm">Document officiel du Ministère</span>
              </div>
            </div>
            
            <h3 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4 leading-tight">
              Téléchargez le <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-400">{config.title}</span>
            </h3>
            
            <p className="text-slate-300 mb-6 leading-relaxed">
              {config.description}
            </p>
            
            <ul className="space-y-3">
              {[
                'Programme complet des 2 années',
                'Objectifs pédagogiques détaillés',
                'Contenu par matière et par semestre',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-3.5 h-3.5 text-primary" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right side - Form */}
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white/10">
            <h4 className="text-lg font-semibold text-white mb-6 text-center">
              Recevez votre programme
            </h4>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Prénom</label>
                  <Input
                    type="text"
                    placeholder="Votre prénom"
                    value={formData.first_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                    className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Nom</label>
                  <Input
                    type="text"
                    placeholder="Votre nom"
                    value={formData.last_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                    className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Téléphone</label>
                <Input
                  type="tel"
                  placeholder="06 12 34 56 78"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
                <Input
                  type="email"
                  placeholder="votre@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-primary focus:ring-primary/30"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Niveau d'études de l'élève en {schoolYearLabel()}</label>
                <select
                  value={formData.student_level}
                  onChange={(e) => setFormData(prev => ({ ...prev, student_level: e.target.value }))}
                  required
                  className="w-full h-10 rounded-md px-3 text-sm bg-white/10 border border-white/20 text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/30"
                >
                  <option value="" disabled className="text-slate-900">Sélectionnez le niveau</option>
                  {STUDENT_LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="text-slate-900">{opt.label}</option>
                  ))}
                </select>
              </div>

              <Button
                type="submit" 
                size="lg" 
                className="w-full rounded-full bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90 text-white font-semibold shadow-lg shadow-primary/30" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5 mr-2" />
                    Recevoir le programme officiel
                  </>
                )}
              </Button>
              
              <p className="text-xs text-slate-500 text-center">
                En soumettant ce formulaire, vous acceptez de recevoir des communications de WeiD.
              </p>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProgrammeOfficielCTA;
