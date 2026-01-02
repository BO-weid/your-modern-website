import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

type ProgramType = 'mpsi' | 'ecg';

interface ProgrammeOfficielCTAProps {
  variant?: 'default' | 'compact';
  program?: ProgramType;
  className?: string;
}

const programConfig: Record<ProgramType, { title: string; apiProgram: string; description: string }> = {
  mpsi: {
    title: 'Programme officiel MPSI',
    apiProgram: 'programme-officiel-mpsi',
    description: 'Le programme complet de mathématiques, physique, chimie et informatique tel que défini par le Ministère.',
  },
  ecg: {
    title: 'Programme officiel ECG',
    apiProgram: 'programme-officiel-ecg',
    description: 'Le programme complet d\'économie, géopolitique, mathématiques et culture générale.',
  },
};

export const ProgrammeOfficielCTA = ({ variant = 'default', program = 'mpsi', className = '' }: ProgrammeOfficielCTAProps) => {
  const config = programConfig[program];
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.first_name || !formData.last_name || !formData.email) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs.",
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
        className={`bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10 rounded-2xl p-8 text-center ${className}`}
      >
        <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-serif font-bold text-foreground mb-2">
          Programme envoyé !
        </h3>
        <p className="text-foreground/70 mb-4">
          Consultez votre boîte mail pour accéder au {config.title} complet.
        </p>
        <Button
          variant="outline"
          className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
          onClick={() => {
            setIsSuccess(false);
            setFormData({ first_name: '', last_name: '', email: '' });
          }}
        >
          Demander pour un autre email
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
        className={`bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl p-6 border border-primary/20 ${className}`}
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-foreground">{config.title}</h3>
              <p className="text-sm text-foreground/60">Recevez-le gratuitement par email</p>
            </div>
          </div>
          
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
            <Input
              type="text"
              placeholder="Prénom"
              value={formData.first_name}
              onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
              className="flex-1 min-w-0"
              required
            />
            <Input
              type="text"
              placeholder="Nom"
              value={formData.last_name}
              onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
              className="flex-1 min-w-0"
              required
            />
            <Input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="flex-1 min-w-0"
              required
            />
            <Button type="submit" disabled={isLoading} className="rounded-full whitespace-nowrap">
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
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`bg-gradient-to-br from-section-light-bg via-white to-primary/5 rounded-3xl p-8 md:p-10 border border-primary/20 shadow-lg ${className}`}
    >
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center">
              <FileText className="w-7 h-7 text-primary-foreground" />
            </div>
            <span className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full">
              Gratuit • 100% officiel
            </span>
          </div>
          
          <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-3">
            Téléchargez le <span className="text-primary">{config.title}</span>
          </h3>
          
          <p className="text-foreground/70 mb-4">
            {config.description}
          </p>
          
          <ul className="space-y-2">
            {[
              'Programme complet des 2 années',
              'Objectifs pédagogiques détaillés',
              'Contenu par matière et par semestre',
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-foreground/70">
                <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Prénom</label>
              <Input
                type="text"
                placeholder="Votre prénom"
                value={formData.first_name}
                onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Nom</label>
              <Input
                type="text"
                placeholder="Votre nom"
                value={formData.last_name}
                onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
            <Input
              type="email"
              placeholder="votre@email.com"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>
          
          <Button type="submit" size="lg" className="w-full rounded-full" disabled={isLoading}>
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
          
          <p className="text-xs text-foreground/50 text-center">
            En soumettant ce formulaire, vous acceptez de recevoir des communications de WeiD.
          </p>
        </form>
      </div>
    </motion.div>
  );
};

export default ProgrammeOfficielCTA;
