import { useState, useEffect, useCallback, useRef } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { GraduationCap, Upload, CheckCircle, User, School, FileText, Users, Sparkles, BookOpen, Palette, Trophy, Info, ArrowRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import { CandidatureGratuiteBanner } from '@/components/admission/CandidatureGratuiteBanner';
import { ProcessusCandidatureGrid } from '@/components/admission/ProcessusCandidatureGrid';
import { PourquoiGratuitCard } from '@/components/admission/PourquoiGratuitCard';

// Programs configuration
const programs = [
  { value: 'prepa-ecg', label: 'WeiD Prépa ECG', icon: BookOpen, type: 'prepa' },
  { value: 'prepa-mpsi', label: 'WeiD Prépa MPSI/MP', icon: BookOpen, type: 'prepa' },
  { value: 'prepa-pcsi', label: 'WeiD Prépa PCSI (PSI/PC)', icon: BookOpen, type: 'prepa' },
  { value: 'school-talents', label: 'WeiD School Talents', icon: Sparkles, type: 'talents' },
];

// Niveaux dynamiques par type de programme
const niveauxByProgram = {
  prepa: [
    { value: 'terminale', label: 'Terminale' },
    { value: 'bac+1', label: 'Bac+1 (réorientation)' },
    { value: 'cube', label: 'Cube (ou 5/2 pour les scientifiques)' },
  ],
  talents: [
    { value: 'terminale', label: 'Terminale (Bac en cours)' },
    { value: 'bac-obtenu', label: 'Baccalauréat obtenu' },
    { value: 'bac+1', label: 'Bac+1 (intégration en 2ème année)' },
  ],
};

const specialites = [
  'Mathématiques',
  'Physique-Chimie',
  'SVT',
  'SES',
  'HGGSP',
  'Humanités, Littérature et Philosophie',
  'LLCE',
  'NSI',
  'Arts',
  'Autre',
];

// Options ECG - ESH/HGG (for all ECG candidates)
const optionsEcg = [
  { value: 'esh', label: 'ESH (Économie, Sociologie, Histoire)' },
  { value: 'hgg', label: 'HGG (Histoire, Géographie, Géopolitique)' },
  { value: 'indecis', label: 'Indécis / Pas encore décidé' },
];

// Options Maths (only for 2nd year / khûbe ECG candidates)
const optionsMaths = [
  { value: 'maths-approfondies', label: 'Mathématiques approfondies' },
  { value: 'maths-appliquees', label: 'Mathématiques appliquées' },
];

const disciplinesArtistiques = [
  'Danse classique',
  'Danse contemporaine',
  'Musique - Piano',
  'Musique - Violon',
  'Musique - Chant',
  'Musique - Autre instrument',
  'Théâtre',
  'Arts plastiques',
  'Cinéma',
  'Autre discipline artistique',
];

const disciplinesSportives = [
  'Tennis',
  'Football',
  'Basketball',
  'Natation',
  'Athlétisme',
  'Équitation',
  'Golf',
  'Gymnastique',
  'Sports de combat',
  'Autre discipline sportive',
];

const niveauxSportifs = [
  { value: 'departementale', label: 'Départemental' },
  { value: 'regionale', label: 'Régional' },
  { value: 'nationale', label: 'National' },
  { value: 'internationale', label: 'International' },
];

const niveauxArtistiques = [
  { value: 'cnsm', label: 'CNSM' },
  { value: 'crr', label: 'CRR' },
  { value: 'crd', label: 'CRD' },
  { value: 'crc', label: 'CRC' },
  { value: 'cri', label: 'CRI' },
  { value: 'autre', label: 'Autre' },
];

// localStorage keys for candidature persistence
const STORAGE_KEYS = {
  email: 'weid_candidature_email',
  candidatureId: 'weid_candidature_id',
  contactId: 'weid_contact_id',
};

const Candidature = () => {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(0); // 0 = choix du programme
  const [isSuccess, setIsSuccess] = useState(false);
  const [candidatureId, setCandidatureId] = useState<string | null>(null);
  const [contactId, setContactId] = useState<string | null>(null);
  
  // Recovery state
  const [isRecovering, setIsRecovering] = useState(true); // Start as true to show loading
  const [hasRecoveredCandidature, setHasRecoveredCandidature] = useState(false);
  const [uploadedBulletinsUrls, setUploadedBulletinsUrls] = useState<string[]>([]);
  const [uploadedCopiesUrls, setUploadedCopiesUrls] = useState<string[]>([]);
  
  // Email recovery state (manual recovery from step 0)
  const [showEmailRecovery, setShowEmailRecovery] = useState(false);
  // Écran intermédiaire « Prépa ECG » : candidature ECG classique OU WeiD Ascension.
  const [showEcgSubChoice, setShowEcgSubChoice] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [isRecoveringByEmail, setIsRecoveringByEmail] = useState(false);
  
  // Auto-save state
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const initialProgram = searchParams.get('program') || '';
  
  const [formData, setFormData] = useState({
    // Program choice (Step 0)
    program: initialProgram,
    // Personal info (Step 1)
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    dateNaissance: '',
    niveau: '',
    // Education (Step 2)
    lycee: '',
    ville: '',
    codePostal: '',
    classe: '',
    specialitesChoisies: [] as string[],
    lv1: '',
    lv2: '',
    majeuresChoisies: [] as string[],
    motivation: '',
    // School Talents specific (Step 2 for talents)
    profilType: '' as 'artistique' | 'sportif' | '',
    discipline: '',
    niveauPratique: '',
    niveauPratiqueAutre: '',
    heuresPratiqueSemaine: '',
    // School Talents motivation questions
    motivationWeid: '',
    equilibreEtudesPratique: '',
    enseignementDebutant: '',
    objectifsDiscipline: '',
    objectifsAcademiques: '',
    qualiteAtout: '',
    complementInfo: '',
    // Parent info (Step 4)
    parent1Civilite: '',
    parent1Prenom: '',
    parent1Nom: '',
    parent1Email: '',
    parent1Telephone: '',
  });

  const [files, setFiles] = useState<{
    bulletin1: File | null;
    bulletin2: File | null;
    bulletin3: File | null;
    bulletin4: File | null;
    bulletin5: File | null;
    copie1: File | null;
    copie2: File | null;
    documentComplementaire: File | null;
  }>({
    bulletin1: null,
    bulletin2: null,
    bulletin3: null,
    bulletin4: null,
    bulletin5: null,
    copie1: null,
    copie2: null,
    documentComplementaire: null,
  });

  // Get required copies based on program
  const getRequiredCopies = () => {
    // Cubes ECG : pas de copies (uniquement bulletins + relevé BCE)
    if (formData.program === 'prepa-ecg' && formData.niveau === 'cube') {
      return [];
    }

    if (formData.program === 'prepa-ecg') {
      return [
        { key: 'copie1', label: 'Copie de Philosophie' },
        { key: 'copie2', label: "Copie de SES ou d'HGG (selon votre option de Terminale)" },
      ];
    }
    
    if (formData.program === 'prepa-mpsi' || formData.program === 'prepa-pcsi') {
      return [
        { key: 'copie1', label: 'Copie de Philosophie' },
        { key: 'copie2', label: 'Copie de Mathématiques ou de Physique' },
      ];
    }
    
    return []; // School Talents : pas de copies
  };

  // Get program type
  const getProgramType = () => {
    const program = programs.find(p => p.value === formData.program);
    return program?.type || 'prepa';
  };

  const isSchoolTalents = formData.program === 'school-talents';
  const isEcgCube = formData.program === 'prepa-ecg' && formData.niveau === 'cube';

  // Get niveaux for current program
  const getNiveaux = () => {
    const type = getProgramType();
    return niveauxByProgram[type as keyof typeof niveauxByProgram] || niveauxByProgram.prepa;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSpecialiteToggle = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      specialitesChoisies: prev.specialitesChoisies.includes(spec)
        ? prev.specialitesChoisies.filter(s => s !== spec)
        : [...prev.specialitesChoisies, spec],
    }));
  };

  const handleMajeureToggle = (maj: string) => {
    setFormData(prev => ({
      ...prev,
      majeuresChoisies: prev.majeuresChoisies.includes(maj)
        ? prev.majeuresChoisies.filter(m => m !== maj)
        : [...prev.majeuresChoisies, maj],
    }));
  };

  // Save partial candidature via Edge Function
  const savePartialCandidature = useCallback(async (currentStep: number) => {
    if (!formData.email || !formData.program) return;
    
    try {
      // Get UTM params
      const urlParams = new URLSearchParams(window.location.search);
      
      const { data, error } = await supabase.functions.invoke('submit-candidature', {
        body: {
          // Personal info
          civilite: formData.civilite,
          prenom: formData.prenom,
          nom: formData.nom,
          email: formData.email,
          telephone: formData.telephone,
          dateNaissance: formData.dateNaissance,
          niveau: formData.niveau,
          
          // Education
          lycee: formData.lycee,
          ville: formData.ville,
          codePostal: formData.codePostal,
          classe: formData.classe,
          specialitesChoisies: formData.specialitesChoisies,
          lv1: formData.lv1,
          lv2: formData.lv2,
          majeuresChoisies: formData.majeuresChoisies,
          motivation: formData.motivation,
          
          // Program
          program: formData.program,
          
          // School Talents specific
          profilType: formData.profilType,
          discipline: formData.discipline,
          niveauPratique: formData.niveauPratique,
          niveauPratiqueAutre: formData.niveauPratiqueAutre,
          heuresPratiqueSemaine: formData.heuresPratiqueSemaine,
          objectifsDiscipline: formData.objectifsDiscipline,
          // School Talents motivation questions
          motivationWeid: formData.motivationWeid,
          equilibreEtudesPratique: formData.equilibreEtudesPratique,
          enseignementDebutant: formData.enseignementDebutant,
          objectifsAcademiques: formData.objectifsAcademiques,
          qualiteAtout: formData.qualiteAtout,
          complementInfo: formData.complementInfo,
          
          // UTM params
          utm_params: {
            utm_source: urlParams.get('utm_source'),
            utm_medium: urlParams.get('utm_medium'),
            utm_campaign: urlParams.get('utm_campaign'),
            utm_content: urlParams.get('utm_content'),
          },
          
          // Control flags
          isPartial: true,
          currentStep,
          
          // Existing IDs
          existingContactId: contactId,
          existingCandidatureId: candidatureId,
        },
      });

      if (error) {
        console.error('Error saving partial candidature:', error);
        return;
      }

      if (data?.contactId) {
        setContactId(data.contactId);
        localStorage.setItem(STORAGE_KEYS.contactId, data.contactId);
      }
      if (data?.candidatureId) {
        setCandidatureId(data.candidatureId);
        localStorage.setItem(STORAGE_KEYS.candidatureId, data.candidatureId);
      }
      // Always save email
      if (formData.email) {
        localStorage.setItem(STORAGE_KEYS.email, formData.email);
      }
      
      console.log('Partial candidature saved:', data);
    } catch (error) {
      console.error('Error saving partial candidature:', error);
    }
  }, [contactId, candidatureId, formData]);

  // Save on step change
  const handleStepChange = async (newStep: number) => {
    if (newStep > step && step >= 1) {
      await savePartialCandidature(newStep);
    }
    setStep(newStep);
  };

  // Helper to extract human-readable error messages
  const getHumanError = (err: unknown): string => {
    if (err && typeof err === 'object') {
      if ('message' in err && typeof (err as { message: unknown }).message === 'string') {
        return (err as { message: string }).message;
      }
      if ('error' in err && typeof (err as { error: unknown }).error === 'string') {
        return (err as { error: string }).error;
      }
      try {
        const stringified = JSON.stringify(err);
        if (stringified !== '{}') return stringified;
      } catch {
        // Ignore stringify errors
      }
    }
    if (typeof err === 'string') return err;
    return "Une erreur est survenue lors de l'envoi de votre candidature.";
  };

  // Get content type from file extension (fixes iOS Safari issue where file.type can be empty)
  const getContentType = (file: File): string => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      'pdf': 'application/pdf',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'webp': 'image/webp',
    };
    return mimeTypes[ext || ''] || file.type || 'application/octet-stream';
  };

  // Validate file before upload
  const validateFile = (file: File): { valid: boolean; error?: string } => {
    const maxSize = 20 * 1024 * 1024; // 20MB
    const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];
    const ext = file.name.split('.').pop()?.toLowerCase();

    if (file.size > maxSize) {
      return { valid: false, error: `Le fichier "${file.name}" est trop volumineux (max 20 Mo).` };
    }

    if (!ext || !allowedExtensions.includes(ext)) {
      return { valid: false, error: `Le fichier "${file.name}" n'est pas au format autorisé (PDF, JPG, PNG).` };
    }

    return { valid: true };
  };

  const uploadFile = async (file: File, folder: string) => {
    // Validate file first
    const validation = validateFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const fileExt = file.name.split('.').pop()?.toLowerCase();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    // Force contentType to fix iOS Safari issue
    const contentType = getContentType(file);

    const { error } = await supabase.storage
      .from('candidatures-documents')
      .upload(filePath, file, {
        contentType,
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      throw new Error(`Échec de l'envoi du fichier "${file.name}": ${error.message}`);
    }
    return filePath;
  };

  // Validation function for School Talents form
  const validateSchoolTalentsForm = (): string[] => {
    const errors: string[] = [];
    
    // Step 1 - Personal info
    if (!formData.civilite) errors.push('Civilité');
    if (!formData.prenom?.trim()) errors.push('Prénom');
    if (!formData.nom?.trim()) errors.push('Nom');
    if (!formData.email?.trim()) errors.push('Email');
    if (!formData.telephone?.trim()) errors.push('Téléphone');
    if (!formData.dateNaissance?.trim()) errors.push('Date de naissance');
    if (!formData.niveau) errors.push('Niveau d\'études');
    
    // Step 2 - Profile (School Talents specific)
    if (!formData.profilType) errors.push('Profil (Artiste/Sportif)');
    if (!formData.discipline?.trim()) errors.push('Discipline');
    if (!formData.niveauPratique) errors.push('Niveau de pratique');
    if (formData.profilType === 'artistique' && formData.niveauPratique === 'autre' && !formData.niveauPratiqueAutre?.trim()) errors.push('Précision du niveau de pratique');
    if (!formData.heuresPratiqueSemaine?.trim()) errors.push('Heures de pratique / semaine');
    if (!formData.lycee?.trim()) errors.push('Lycée d\'origine');
    if (!formData.ville?.trim()) errors.push('Ville');
    
    // Step 2 - Motivation questions
    if (!formData.motivationWeid?.trim()) errors.push('Motivation WeiD School Talents');
    if (!formData.equilibreEtudesPratique?.trim()) errors.push('Équilibre études/pratique');
    if (!formData.enseignementDebutant?.trim()) errors.push('Enseignement à un débutant');
    if (!formData.objectifsDiscipline?.trim()) errors.push('Objectifs dans la discipline');
    if (!formData.objectifsAcademiques?.trim()) errors.push('Objectifs académiques');
    if (!formData.qualiteAtout?.trim()) errors.push('Qualité/atout professionnel');
    
    // Step 3 - Documents (5 bulletins required - check both new files and already uploaded)
    if (!files.bulletin1 && !uploadedBulletinsUrls[0]) errors.push('Bulletin 1');
    if (!files.bulletin2 && !uploadedBulletinsUrls[1]) errors.push('Bulletin 2');
    if (!files.bulletin3 && !uploadedBulletinsUrls[2]) errors.push('Bulletin 3');
    if (!files.bulletin4 && !uploadedBulletinsUrls[3]) errors.push('Bulletin 4');
    if (!files.bulletin5 && !uploadedBulletinsUrls[4]) errors.push('Bulletin 5');
    
    // Step 4 - Parent/Legal representative (all required)
    if (!formData.parent1Civilite) errors.push('Civilité du représentant légal');
    if (!formData.parent1Prenom?.trim()) errors.push('Prénom du représentant légal');
    if (!formData.parent1Nom?.trim()) errors.push('Nom du représentant légal');
    if (!formData.parent1Email?.trim()) errors.push('Email du représentant légal');
    if (!formData.parent1Telephone?.trim()) errors.push('Téléphone du représentant légal');
    
    return errors;
  };

  // Validation function for Prépa forms (ECG/MPSI)
  const validatePrepaForm = (): string[] => {
    const errors: string[] = [];
    
    // Step 1 - Personal info (required for all)
    if (!formData.civilite) errors.push('Civilité');
    if (!formData.prenom?.trim()) errors.push('Prénom');
    if (!formData.nom?.trim()) errors.push('Nom');
    if (!formData.email?.trim()) errors.push('Email');
    if (!formData.telephone?.trim()) errors.push('Téléphone');
    if (!formData.niveau) errors.push('Niveau d\'études');
    if (!formData.dateNaissance?.trim()) errors.push('Date de naissance');
    
    // Step 2 - Education (required)
    if (!formData.lycee?.trim()) errors.push('Lycée d\'origine');
    if (!formData.ville?.trim()) errors.push('Ville');
    if (!formData.codePostal?.trim()) errors.push('Code postal');
    if (!formData.classe?.trim()) errors.push('Classe actuelle');
    if (!formData.lv1?.trim()) errors.push('LV1');
    if (!formData.lv2?.trim()) errors.push('LV2');
    if (formData.specialitesChoisies.length === 0) errors.push('Spécialités (min. 1)');
    if (!formData.motivation?.trim()) errors.push('Motivation');
    
    // Step 3 - Documents
    if (isEcgCube) {
      // Cubes ECG : 2 derniers bulletins de prépa + relevé de notes BCE
      if (!files.bulletin1 && !uploadedBulletinsUrls[0]) errors.push('Bulletin 1 (Prépa — dernier disponible)');
      if (!files.bulletin2 && !uploadedBulletinsUrls[1]) errors.push('Bulletin 2 (Prépa — précédent)');
      if (!files.documentComplementaire) errors.push('Relevé de notes BCE');
    } else {
      // 5 bulletins requis
      if (!files.bulletin1 && !uploadedBulletinsUrls[0]) errors.push('Bulletin 1');
      if (!files.bulletin2 && !uploadedBulletinsUrls[1]) errors.push('Bulletin 2');
      if (!files.bulletin3 && !uploadedBulletinsUrls[2]) errors.push('Bulletin 3');
      if (!files.bulletin4 && !uploadedBulletinsUrls[3]) errors.push('Bulletin 4');
      if (!files.bulletin5 && !uploadedBulletinsUrls[4]) errors.push('Bulletin 5');
    }
    
    // Step 3 - Required copies for ECG/MPSI (check both new files and already uploaded)
    const requiredCopies = getRequiredCopies();
    for (let i = 0; i < requiredCopies.length; i++) {
      const copy = requiredCopies[i];
      if (!files[copy.key as keyof typeof files] && !uploadedCopiesUrls[i]) {
        errors.push(copy.label);
      }
    }
    
    // Step 4 - Legal representative (required)
    if (!formData.parent1Civilite) errors.push('Civilité du représentant légal');
    if (!formData.parent1Prenom?.trim()) errors.push('Prénom du représentant légal');
    if (!formData.parent1Nom?.trim()) errors.push('Nom du représentant légal');
    if (!formData.parent1Email?.trim()) errors.push('Email du représentant légal');
    if (!formData.parent1Telephone?.trim()) errors.push('Téléphone du représentant légal');
    
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form before submission based on program type
    let validationErrors: string[] = [];
    
    if (isSchoolTalents) {
      validationErrors = validateSchoolTalentsForm();
    } else {
      validationErrors = validatePrepaForm();
    }
    
    if (validationErrors.length > 0) {
      toast({
        title: "Candidature incomplète",
        description: `Veuillez compléter les champs suivants :\n- ${validationErrors.join('\n- ')}`,
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);

    try {
      // Get UTM params
      const urlParams = new URLSearchParams(window.location.search);

      // Upload files first (storage still works with anonymous uploads)
      // Start with already uploaded files, then add new ones
      let bulletinsUrls: string[] = [...uploadedBulletinsUrls];
      let copiesUrls: string[] = [...uploadedCopiesUrls];
      let documentComplementaireUrl: string | null = null;

      // Upload new bulletins (only if they are new files, replace at specific positions)
      const bulletinFilesList = [files.bulletin1, files.bulletin2, files.bulletin3, files.bulletin4, files.bulletin5];
      for (let i = 0; i < bulletinFilesList.length; i++) {
        const bulletin = bulletinFilesList[i];
        if (bulletin) {
          const url = await uploadFile(bulletin, 'bulletins');
          // Replace or add at this position
          if (i < bulletinsUrls.length) {
            bulletinsUrls[i] = url;
          } else {
            // Fill gaps with empty strings if needed and add
            while (bulletinsUrls.length < i) {
              bulletinsUrls.push('');
            }
            bulletinsUrls.push(url);
          }
        }
      }
      // Filter out any empty strings
      bulletinsUrls = bulletinsUrls.filter(url => url);

      // Upload new copies (ECG/MPSI)
      const copyFilesList = [files.copie1, files.copie2];
      for (let i = 0; i < copyFilesList.length; i++) {
        const copy = copyFilesList[i];
        if (copy) {
          const url = await uploadFile(copy, 'copies');
          if (i < copiesUrls.length) {
            copiesUrls[i] = url;
          } else {
            while (copiesUrls.length < i) {
              copiesUrls.push('');
            }
            copiesUrls.push(url);
          }
        }
      }
      copiesUrls = copiesUrls.filter(url => url);

      // Upload optional document
      if (files.documentComplementaire) {
        documentComplementaireUrl = await uploadFile(files.documentComplementaire, 'documents');
      }

      // Submit candidature via Edge Function
      const { data, error } = await supabase.functions.invoke('submit-candidature', {
        body: {
          // Personal info
          civilite: formData.civilite,
          prenom: formData.prenom,
          nom: formData.nom,
          email: formData.email,
          telephone: formData.telephone,
          dateNaissance: formData.dateNaissance,
          niveau: formData.niveau,
          
          // Education
          lycee: formData.lycee,
          ville: formData.ville,
          codePostal: formData.codePostal,
          classe: formData.classe,
          specialitesChoisies: formData.specialitesChoisies,
          lv1: formData.lv1,
          lv2: formData.lv2,
          majeuresChoisies: formData.majeuresChoisies,
          motivation: formData.motivation,
          
          // Program
          program: formData.program,
          
          // School Talents specific
          profilType: formData.profilType,
          discipline: formData.discipline,
          niveauPratique: formData.niveauPratique,
          heuresPratiqueSemaine: formData.heuresPratiqueSemaine,
          objectifsDiscipline: formData.objectifsDiscipline,
          // School Talents motivation questions
          motivationWeid: formData.motivationWeid,
          equilibreEtudesPratique: formData.equilibreEtudesPratique,
          enseignementDebutant: formData.enseignementDebutant,
          objectifsAcademiques: formData.objectifsAcademiques,
          qualiteAtout: formData.qualiteAtout,
          
          // Parent info
          parent1: formData.parent1Email ? {
            civilite: formData.parent1Civilite,
            prenom: formData.parent1Prenom,
            nom: formData.parent1Nom,
            email: formData.parent1Email,
            telephone: formData.parent1Telephone,
          } : undefined,
          
          // Files (already uploaded paths)
          files: {
            bulletinsUrls: bulletinsUrls.length > 0 ? bulletinsUrls : undefined,
            copiesUrls: copiesUrls.length > 0 ? copiesUrls : undefined,
            documentComplementaireUrl: documentComplementaireUrl || undefined,
          },
          
          // UTM params
          utm_params: {
            utm_source: urlParams.get('utm_source'),
            utm_medium: urlParams.get('utm_medium'),
            utm_campaign: urlParams.get('utm_campaign'),
            utm_content: urlParams.get('utm_content'),
          },
          
          // Control flags
          isPartial: false,
          currentStep: 4,
          
          // Existing IDs
          existingContactId: contactId,
          existingCandidatureId: candidatureId,
        },
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Erreur lors de l\'envoi de la candidature');
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      // Clear stored candidature data
      clearStoredCandidature();
      
      setIsSuccess(true);
      toast({
        title: "Candidature envoyée !",
        description: "Nous vous recontacterons très prochainement.",
      });
    } catch (error) {
      console.error('Error submitting candidature:', error);
      const errorMessage = getHumanError(error);
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Clear localStorage on successful submission
  const clearStoredCandidature = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.email);
    localStorage.removeItem(STORAGE_KEYS.candidatureId);
    localStorage.removeItem(STORAGE_KEYS.contactId);
  }, []);

  // Manual email recovery handler
  const handleEmailRecovery = async () => {
    if (!recoveryEmail.trim()) return;
    setIsRecoveringByEmail(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-candidature-progress', {
        body: { email: recoveryEmail.trim() },
      });
      if (error || !data?.found) {
        toast({
          title: "Aucune candidature trouvée",
          description: "Aucune candidature en cours n'a été trouvée avec cet email.",
          variant: "destructive",
        });
        setIsRecoveringByEmail(false);
        return;
      }
      if (data.candidature && data.contact) {
        setCandidatureId(data.candidature.id);
        setContactId(data.contact.id);
        localStorage.setItem(STORAGE_KEYS.candidatureId, data.candidature.id);
        localStorage.setItem(STORAGE_KEYS.contactId, data.contact.id);
        localStorage.setItem(STORAGE_KEYS.email, recoveryEmail.trim());
        setFormData(prev => ({
          ...prev,
          program: data.candidature.program || '',
          civilite: data.contact.civilite || '',
          prenom: data.contact.prenom || '',
          nom: data.contact.nom || '',
          email: data.contact.email || '',
          telephone: data.contact.telephone || '',
          dateNaissance: data.contact.dateNaissance || '',
          niveau: data.candidature.niveau || '',
          lycee: data.contact.lycee || '',
          ville: data.contact.ville || '',
          codePostal: data.contact.codePostal || '',
          classe: data.contact.classe || '',
          specialitesChoisies: data.contact.specialites || [],
          lv1: data.contact.lv1 || '',
          lv2: data.contact.lv2 || '',
          majeuresChoisies: data.candidature.majeures || [],
          motivation: data.candidature.motivation || '',
          profilType: data.candidature.profilType || '',
          discipline: data.candidature.discipline || '',
          niveauPratique: data.candidature.niveauPratique || '',
          niveauPratiqueAutre: data.candidature.niveauPratiqueAutre || '',
          heuresPratiqueSemaine: data.candidature.heuresPratiqueSemaine?.toString() || '',
          motivationWeid: data.candidature.motivationWeid || '',
          equilibreEtudesPratique: data.candidature.equilibreEtudesPratique || '',
          enseignementDebutant: data.candidature.enseignementDebutant || '',
          objectifsDiscipline: data.candidature.objectifsDiscipline || '',
          objectifsAcademiques: data.candidature.objectifsAcademiques || '',
          qualiteAtout: data.candidature.qualiteAtout || '',
          complementInfo: data.candidature.complementInfo || '',
          parent1Civilite: data.parent?.civilite || '',
          parent1Prenom: data.parent?.prenom || '',
          parent1Nom: data.parent?.nom || '',
          parent1Email: data.parent?.email || '',
          parent1Telephone: data.parent?.telephone || '',
        }));
        if (data.candidature.bulletinsUrls?.length > 0) {
          setUploadedBulletinsUrls(data.candidature.bulletinsUrls);
        }
        if (data.candidature.copiesUrls?.length > 0) {
          setUploadedCopiesUrls(data.candidature.copiesUrls);
        }
        const recoveredStep = data.candidature.currentStep || 1;
        setStep(recoveredStep);
        setHasRecoveredCandidature(true);
        setShowEmailRecovery(false);
        toast({
          title: "Candidature retrouvée !",
          description: "Vos informations ont été restaurées. Continuez où vous vous êtes arrêté(e).",
        });
      }
    } catch (err) {
      console.error('Email recovery error:', err);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la recherche.",
        variant: "destructive",
      });
    } finally {
      setIsRecoveringByEmail(false);
    }
  };


  const handleStartFresh = useCallback(() => {
    clearStoredCandidature();
    setCandidatureId(null);
    setContactId(null);
    setUploadedBulletinsUrls([]);
    setUploadedCopiesUrls([]);
    setHasRecoveredCandidature(false);
    setStep(0);
    setFormData({
      program: '',
      civilite: '',
      prenom: '',
      nom: '',
      email: '',
      telephone: '',
      dateNaissance: '',
      niveau: '',
      lycee: '',
      ville: '',
      codePostal: '',
      classe: '',
      specialitesChoisies: [],
      lv1: '',
      lv2: '',
      majeuresChoisies: [],
      motivation: '',
      profilType: '',
      discipline: '',
      niveauPratique: '',
      niveauPratiqueAutre: '',
      heuresPratiqueSemaine: '',
      motivationWeid: '',
      equilibreEtudesPratique: '',
      enseignementDebutant: '',
      objectifsDiscipline: '',
      objectifsAcademiques: '',
      qualiteAtout: '',
      complementInfo: '',
      parent1Civilite: '',
      parent1Prenom: '',
      parent1Nom: '',
      parent1Email: '',
      parent1Telephone: '',
    });
    setFiles({
      bulletin1: null,
      bulletin2: null,
      bulletin3: null,
      bulletin4: null,
      bulletin5: null,
      copie1: null,
      copie2: null,
      documentComplementaire: null,
    });
    toast({
      title: "Nouvelle candidature",
      description: "Vous pouvez commencer une nouvelle candidature.",
    });
  }, [clearStoredCandidature, toast]);

  // Recover candidature from localStorage on mount
  useEffect(() => {
    const recoverCandidature = async () => {
      const storedCandidatureId = localStorage.getItem(STORAGE_KEYS.candidatureId);
      const storedEmail = localStorage.getItem(STORAGE_KEYS.email);
      const storedContactId = localStorage.getItem(STORAGE_KEYS.contactId);
      
      // If no stored data, just finish loading
      if (!storedCandidatureId && !storedEmail) {
        setIsRecovering(false);
        return;
      }
      
      try {
        const { data, error } = await supabase.functions.invoke('get-candidature-progress', {
          body: {
            candidatureId: storedCandidatureId,
            email: storedEmail,
            contactId: storedContactId,
          },
        });
        
        if (error) {
          console.error('Error recovering candidature:', error);
          setIsRecovering(false);
          return;
        }
        
        if (data?.found && data.candidature && data.contact) {
          // Restore IDs
          setCandidatureId(data.candidature.id);
          setContactId(data.contact.id);
          
          // Restore form data
          setFormData(prev => ({
            ...prev,
            program: data.candidature.program || '',
            civilite: data.contact.civilite || '',
            prenom: data.contact.prenom || '',
            nom: data.contact.nom || '',
            email: data.contact.email || '',
            telephone: data.contact.telephone || '',
            dateNaissance: data.contact.dateNaissance || '',
            niveau: data.candidature.niveau || '',
            lycee: data.contact.lycee || '',
            ville: data.contact.ville || '',
            codePostal: data.contact.codePostal || '',
            classe: data.contact.classe || '',
            specialitesChoisies: data.contact.specialites || [],
            lv1: data.contact.lv1 || '',
            lv2: data.contact.lv2 || '',
            majeuresChoisies: data.candidature.majeures || [],
            motivation: data.candidature.motivation || '',
            profilType: data.candidature.profilType || '',
            discipline: data.candidature.discipline || '',
            niveauPratique: data.candidature.niveauPratique || '',
            niveauPratiqueAutre: data.candidature.niveauPratiqueAutre || '',
            heuresPratiqueSemaine: data.candidature.heuresPratiqueSemaine?.toString() || '',
            motivationWeid: data.candidature.motivationWeid || '',
            equilibreEtudesPratique: data.candidature.equilibreEtudesPratique || '',
            enseignementDebutant: data.candidature.enseignementDebutant || '',
            objectifsDiscipline: data.candidature.objectifsDiscipline || '',
            objectifsAcademiques: data.candidature.objectifsAcademiques || '',
            qualiteAtout: data.candidature.qualiteAtout || '',
            complementInfo: data.candidature.complementInfo || '',
            // Parent info if exists
            parent1Civilite: data.parent?.civilite || '',
            parent1Prenom: data.parent?.prenom || '',
            parent1Nom: data.parent?.nom || '',
            parent1Email: data.parent?.email || '',
            parent1Telephone: data.parent?.telephone || '',
          }));
          
          // Restore uploaded files URLs
          if (data.candidature.bulletinsUrls?.length > 0) {
            setUploadedBulletinsUrls(data.candidature.bulletinsUrls);
          }
          if (data.candidature.copiesUrls?.length > 0) {
            setUploadedCopiesUrls(data.candidature.copiesUrls);
          }
          
          // Set step to where user left off
          const recoveredStep = data.candidature.currentStep || 1;
          setStep(recoveredStep);
          setHasRecoveredCandidature(true);
          
          console.log('Candidature recovered at step:', recoveredStep);
        } else {
          // No candidature found, clear stored data
          clearStoredCandidature();
        }
      } catch (error) {
        console.error('Error recovering candidature:', error);
      } finally {
        setIsRecovering(false);
      }
    };
    
    recoverCandidature();
  }, [clearStoredCandidature]);

  // Auto-save with 2 second debounce - saves whenever formData changes
  useEffect(() => {
    // Don't auto-save if:
    // - Still recovering from localStorage
    // - No contact/candidature created yet (need at least step 1 completed)
    // - Currently in step 0 (program selection)
    if (isRecovering || !contactId || !candidatureId || step < 1) {
      return;
    }

    // Clear previous timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Set new timeout for 2 seconds debounce
    autoSaveTimeoutRef.current = setTimeout(async () => {
      setIsAutoSaving(true);
      try {
        await savePartialCandidature(step);
        setLastSavedAt(new Date());
        console.log('Auto-saved at', new Date().toLocaleTimeString());
      } catch (error) {
        console.error('Auto-save error:', error);
      } finally {
        setIsAutoSaving(false);
      }
    }, 2000);

    // Cleanup timeout on unmount or before next effect
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [formData, contactId, candidatureId, step, isRecovering, savePartialCandidature]);

  // If program is already set in URL, skip to step 1 (only if not recovering)
  useEffect(() => {
    if (!isRecovering && !hasRecoveredCandidature && initialProgram && programs.some(p => p.value === initialProgram)) {
      setStep(1);
      setFormData(prev => ({ ...prev, program: initialProgram }));
    }
  }, [initialProgram, isRecovering, hasRecoveredCandidature]);

  // Show loading state while recovering
  if (isRecovering) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <section className="pt-32 pb-20">
          <div className="container mx-auto px-6">
            <div className="max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
                <GraduationCap className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-2xl font-serif font-bold text-foreground mb-4">
                Chargement...
              </h1>
              <p className="text-muted-foreground">
                Vérification d'une candidature en cours...
              </p>
            </div>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  if (isSuccess) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <section className="pt-32 pb-20">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto text-center"
            >
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Candidature envoyée !
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Merci pour votre candidature. Notre équipe l'examinera avec attention 
                et vous recontactera dans les plus brefs délais.
              </p>
              <Button asChild>
                <a href="/">Retour à l'accueil</a>
              </Button>
            </motion.div>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  // Step 0: Program selection
  if (step === 0) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        
        <section className="relative min-h-screen flex flex-col overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={weidStudentsGroup} 
              alt="Les étudiants de WeiD" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/60 to-background/40" />
          </div>

          <div className="container mx-auto px-6 relative z-10 pt-32 pb-20 flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto mb-12"
            >
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center backdrop-blur-sm">
                <GraduationCap className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
                Candidater à WeiD
              </h1>
              <p className="text-lg text-foreground/80">
                Choisissez le programme qui correspond à votre projet d'études
              </p>
              <p className="text-sm text-foreground/60 mt-4 max-w-xl mx-auto">
                💡 Si vous hésitez entre WeiD Prépa ECG et WeiD Prépa MPSI, mentionnez-le en commentaire de votre candidature plutôt que de soumettre deux candidatures distinctes.
              </p>
            </motion.div>

            <div className="max-w-4xl mx-auto mb-10">
              <CandidatureGratuiteBanner variant="full" className="!py-0" />
            </div>

            {!showEcgSubChoice && (
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {programs.map((program, i) => {
                const Icon = program.icon;
                return (
                  <motion.button
                    key={program.value}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => {
                      if (program.value === 'prepa-ecg') {
                        setShowEcgSubChoice(true);
                        return;
                      }
                      handleInputChange('program', program.value);
                      setStep(1);
                    }}
                    className="group glass-card rounded-2xl p-8 text-left hover:border-primary/50 transition-all hover:scale-[1.02] backdrop-blur-md"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-foreground mb-2">
                      {program.label}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {program.type === 'prepa' 
                        ? 'Classes préparatoires aux grandes écoles'
                        : 'Bachelor pour artistes et sportifs de haut niveau'}
                    </p>
                  </motion.button>
                );
              })}
            </div>
            )}

            {/* ─────────────────────────────────────────────────────────────
                ÉCRAN INTERMÉDIAIRE « Prépa ECG » :
                (A) candidature Prépa ECG classique → formulaire habituel ;
                (B) WeiD Ascension → site Ascension /notre-offre, NOUVEL ONGLET.
                ───────────────────────────────────────────────────────────── */}
            {showEcgSubChoice && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl mx-auto"
              >
                <button
                  onClick={() => setShowEcgSubChoice(false)}
                  className="mb-6 inline-flex items-center gap-2 text-sm text-foreground/60 hover:text-primary transition-colors"
                >
                  &larr; Retour aux programmes
                </button>
                <div className="text-center mb-8">
                  <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-2">
                    Prépa ECG : deux façons de nous rejoindre
                  </h2>
                  <p className="text-foreground/70">
                    Candidatez à notre prépa, ou complétez votre formation actuelle avec Ascension.
                  </p>
                </div>
                {/* (A) Prépa ECG classique — grande carte, bien mise en avant */}
                <button
                  onClick={() => {
                    handleInputChange('program', 'prepa-ecg');
                    setShowEcgSubChoice(false);
                    setStep(1);
                  }}
                  className="group glass-card w-full rounded-2xl p-8 md:p-10 text-left hover:border-primary/50 transition-all hover:scale-[1.01] backdrop-blur-md"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      <BookOpen className="w-7 h-7 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-1">
                        La prépa classique
                      </p>
                      <h3 className="text-2xl font-serif font-bold text-foreground mb-2">
                        Candidater à la Prépa ECG
                      </h3>
                      <p className="text-muted-foreground">
                        Notre classe préparatoire ECG à Paris, en présentiel. On remplit ensemble votre dossier de candidature.
                      </p>
                      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                        Commencer ma candidature
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </button>
              </motion.div>
            )}

            {/* Email recovery section */}
            <div className="max-w-4xl mx-auto mt-10">
              {!showEmailRecovery ? (
                <button
                  onClick={() => setShowEmailRecovery(true)}
                  className="mx-auto block text-sm text-foreground/60 hover:text-primary transition-colors underline underline-offset-4"
                >
                  Vous avez déjà commencé une candidature ? Reprendre
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="max-w-md mx-auto glass-card rounded-2xl p-6 backdrop-blur-md"
                >
                  <h3 className="text-lg font-serif font-bold text-foreground mb-2">Reprendre une candidature</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Entrez l'adresse email utilisée lors de votre candidature.
                  </p>
                  <div className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="votre@email.com"
                      value={recoveryEmail}
                      onChange={e => setRecoveryEmail(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleEmailRecovery()}
                    />
                    <Button
                      onClick={handleEmailRecovery}
                      disabled={isRecoveringByEmail || !recoveryEmail.trim()}
                    >
                      {isRecoveringByEmail ? 'Recherche...' : <><ArrowRight className="w-4 h-4" /></>}
                    </Button>
                  </div>
                  <button
                    onClick={() => setShowEmailRecovery(false)}
                    className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Annuler
                  </button>
                </motion.div>
              )}
            </div>

            {/* WeiD Ascension — tout en bas, sous « reprendre ». Renvoie vers le
                site Ascension /notre-offre, nouvel onglet. */}
            {showEcgSubChoice && (
              <div className="max-w-4xl mx-auto mt-8">
                <a
                  href="https://ascension.weid.education/notre-offre"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-6 rounded-2xl border border-bordeaux/50 bg-bordeaux/20 p-7 md:p-9 text-foreground shadow-xl backdrop-blur-md transition-all hover:border-bordeaux/70 hover:bg-bordeaux/30 hover:scale-[1.01]"
                >
                  <div className="w-14 h-14 rounded-xl bg-bordeaux/30 flex items-center justify-center shrink-0">
                    <Sparkles className="w-7 h-7 text-foreground" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/60 mb-1">
                      En complément, en ligne
                    </p>
                    <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground">
                      Déjà en prépa ailleurs ? Complétez avec WeiD Ascension
                    </h3>
                    <p className="text-sm md:text-base text-foreground/75 mt-1">
                      Notre prépa complémentaire en ligne pour viser plus haut.
                    </p>
                  </div>
                  <span className="hidden shrink-0 items-center gap-2 text-sm font-medium text-foreground/85 sm:inline-flex">
                    Découvrir
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
                <p className="mt-2 text-center text-xs text-foreground/45">
                  Ouvre le site Ascension dans un nouvel onglet
                </p>
              </div>
            )}
          </div>
        </section>

        <ProcessusCandidatureGrid />
        <PourquoiGratuitCard />

        <Footer />
      </main>
    );
  }

  // Get step configuration based on program
  const getSteps = () => {
    if (isSchoolTalents) {
      return [
        { num: 1, label: 'Informations', icon: User },
        { num: 2, label: 'Profil', icon: formData.profilType === 'sportif' ? Trophy : Palette },
        { num: 3, label: 'Documents', icon: FileText },
        { num: 4, label: 'Parents', icon: Users },
      ];
    }
    return [
      { num: 1, label: 'Informations', icon: User },
      { num: 2, label: 'Parcours', icon: School },
      { num: 3, label: 'Documents', icon: FileText },
      { num: 4, label: 'Parents', icon: Users },
    ];
  };

  const steps = getSteps();

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      <section className="relative min-h-screen flex flex-col overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={weidStudentsGroup} 
            alt="Les étudiants de WeiD" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/50 via-background/30 to-transparent" />
        </div>

        <div className="container mx-auto px-6 relative z-10 pt-32 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center backdrop-blur-sm">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
              Candidature {programs.find(p => p.value === formData.program)?.label}
            </h1>
            <p className="text-lg text-foreground/80">
              Complétez ce formulaire pour soumettre votre candidature.
            </p>
          </motion.div>
        </div>

        {/* Progress Steps */}
        <div className="container mx-auto px-6 relative z-10 pb-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between">
              {steps.map((s, i) => (
                <div key={s.num} className="flex items-center">
                  <button
                    onClick={() => step > s.num && handleStepChange(s.num)}
                    className={`flex flex-col items-center ${step >= s.num ? 'text-primary' : 'text-muted-foreground'}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 backdrop-blur-sm ${
                      step >= s.num ? 'bg-primary text-primary-foreground' : 'bg-secondary/80 text-muted-foreground'
                    }`}>
                      <s.icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs hidden sm:block">{s.label}</span>
                  </button>
                  {i < steps.length - 1 && (
                    <div className={`w-12 sm:w-24 h-0.5 mx-2 ${step > s.num ? 'bg-primary' : 'bg-secondary/80'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="container mx-auto px-6 relative z-10 pb-20">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card rounded-2xl p-8 backdrop-blur-md"
            >
              {/* Recovery banner */}
              {hasRecoveredCandidature && step >= 1 && (
                <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Reprise de votre candidature
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Nous avons retrouvé vos informations. Continuez où vous vous êtes arrêté(e).
                        </p>
                      </div>
                    </div>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm"
                      onClick={handleStartFresh}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      Recommencer
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 1: Personal Info */}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-serif font-bold text-foreground">
                      Informations personnelles
                    </h2>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        handleInputChange('program', '');
                        handleInputChange('niveau', '');
                        setStep(0);
                      }}
                    >
                      Changer de programme
                    </Button>
                  </div>

                  {/* Required documents notice */}
                  <div className="p-4 rounded-xl bg-primary/5 border border-primary/15">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Info className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground mb-2">
                          <span className="font-bold">À l'exception des cubes — </span>
                          Avant de débuter, munissez-vous des éléments suivants :
                        </p>
                        <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                          {formData.program === 'prepa-ecg' && isEcgCube && (
                            <>
                              <li>Vos 2 derniers bulletins de classe préparatoire</li>
                              <li>Votre relevé de notes BCE</li>
                            </>
                          )}
                          {formData.program === 'prepa-ecg' && !isEcgCube && (
                            <>
                              <li>5 derniers bulletins scolaires (par exemple, pour une entrée en 1ʳᵉ année de CPGE : Terminale, Première et Seconde ; pour une entrée en 2ᵉ année ou en khûbe : bulletins de prépa)</li>
                              <li>Copie de Philosophie</li>
                              <li>Copie de SES ou d'HGG (si vous avez cette option en Terminale) — sinon, une deuxième copie de Philosophie</li>
                              <li>Document complémentaire (optionnel)</li>
                            </>
                          )}
                          {(formData.program === 'prepa-mpsi' || formData.program === 'prepa-pcsi') && (
                            <>
                              <li>5 derniers bulletins scolaires (par exemple, pour une entrée en 1ʳᵉ année de CPGE : Terminale, Première et Seconde ; pour une entrée en 2ᵉ année ou en khûbe : bulletins de prépa)</li>
                              <li>Copie de Philosophie</li>
                              <li>Copie de Mathématiques ou de Physique</li>
                              <li>Document complémentaire (optionnel)</li>
                            </>
                          )}
                          {formData.program === 'school-talents' && (
                            <>
                              <li>5 derniers bulletins scolaires (par exemple, pour une entrée en 1ʳᵉ année : Terminale, Première et Seconde ; pour une entrée plus tardive : bulletins post-bac)</li>
                              <li>Document complémentaire (optionnel)</li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="civilite">Civilité *</Label>
                      <Select value={formData.civilite} onValueChange={v => handleInputChange('civilite', v)}>
                        <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="M.">M.</SelectItem>
                          <SelectItem value="Mme">Mme</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="prenom">Prénom *</Label>
                      <Input
                        id="prenom"
                        value={formData.prenom}
                        onChange={e => handleInputChange('prenom', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="nom">Nom *</Label>
                      <Input
                        id="nom"
                        value={formData.nom}
                        onChange={e => handleInputChange('nom', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={e => handleInputChange('email', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="telephone">Téléphone *</Label>
                      <Input
                        id="telephone"
                        type="tel"
                        value={formData.telephone}
                        onChange={e => handleInputChange('telephone', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="dateNaissance">Date de naissance *</Label>
                      <Input
                        id="dateNaissance"
                        type="date"
                        value={formData.dateNaissance}
                        onChange={e => handleInputChange('dateNaissance', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="niveau">Niveau d'études actuel *</Label>
                      <Select value={formData.niveau} onValueChange={v => handleInputChange('niveau', v)}>
                        <SelectTrigger><SelectValue placeholder="Choisir votre niveau" /></SelectTrigger>
                        <SelectContent>
                          {getNiveaux().map(n => (
                            <SelectItem key={n.value} value={n.value}>{n.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* ECG options */}
                  {formData.program === 'prepa-ecg' && (
                    <div className="space-y-4">
                      <div>
                        <Label className="mb-3 block">Options envisagées</Label>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {optionsEcg.map(m => (
                            <div key={m.value} className="flex items-center gap-2">
                              <Checkbox
                                id={m.value}
                                checked={formData.majeuresChoisies.includes(m.value)}
                                onCheckedChange={() => handleMajeureToggle(m.value)}
                              />
                              <label htmlFor={m.value} className="text-sm text-foreground cursor-pointer">
                                {m.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Maths options only for 2nd year or khûbe */}
                      {(formData.niveau === 'bac+1' || formData.niveau === 'cube') && (
                        <div>
                          <Label className="mb-3 block">Option mathématiques</Label>
                          <div className="grid sm:grid-cols-2 gap-3">
                            {optionsMaths.map(m => (
                              <div key={m.value} className="flex items-center gap-2">
                                <Checkbox
                                  id={m.value}
                                  checked={formData.majeuresChoisies.includes(m.value)}
                                  onCheckedChange={() => handleMajeureToggle(m.value)}
                                />
                                <label htmlFor={m.value} className="text-sm text-foreground cursor-pointer">
                                  {m.label}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button type="button" onClick={() => handleStepChange(2)}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 2: Education / Profile */}
              {step === 2 && !isSchoolTalents && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Parcours scolaire
                  </h2>

                  <div>
                    <Label htmlFor="lycee">Lycée d'origine *</Label>
                    <Input
                      id="lycee"
                      value={formData.lycee}
                      onChange={e => handleInputChange('lycee', e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <Label htmlFor="ville">Ville *</Label>
                      <Input
                        id="ville"
                        value={formData.ville}
                        onChange={e => handleInputChange('ville', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="codePostal">Code postal *</Label>
                      <Input
                        id="codePostal"
                        value={formData.codePostal}
                        onChange={e => handleInputChange('codePostal', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="classe">Classe actuelle *</Label>
                      <Input
                        id="classe"
                        value={formData.classe}
                        onChange={e => handleInputChange('classe', e.target.value)}
                        placeholder="Ex: Terminale"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lv1">LV1 *</Label>
                      <Input
                        id="lv1"
                        value={formData.lv1}
                        onChange={e => handleInputChange('lv1', e.target.value)}
                        placeholder="Ex: Anglais"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="lv2">LV2 *</Label>
                      <Input
                        id="lv2"
                        value={formData.lv2}
                        onChange={e => handleInputChange('lv2', e.target.value)}
                        placeholder="Ex: Espagnol"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">Spécialités suivies en Terminale *</Label>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {specialites.map(spec => (
                        <div key={spec} className="flex items-center gap-2">
                          <Checkbox
                            id={spec}
                            checked={formData.specialitesChoisies.includes(spec)}
                            onCheckedChange={() => handleSpecialiteToggle(spec)}
                          />
                          <label htmlFor={spec} className="text-sm text-foreground cursor-pointer">
                            {spec}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="motivation">Motivation *</Label>
                    <Textarea
                      id="motivation"
                      value={formData.motivation}
                      onChange={e => handleInputChange('motivation', e.target.value)}
                      placeholder="Décrivez votre motivation pour rejoindre WeiD..."
                      rows={5}
                      required
                    />
                  </div>

                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => handleStepChange(1)}>
                      Retour
                    </Button>
                    <Button type="button" onClick={() => handleStepChange(3)}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 2: School Talents Profile */}
              {step === 2 && isSchoolTalents && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Votre profil artistique ou sportif
                  </h2>

                  {/* Profile type selection */}
                  <div>
                    <Label className="mb-3 block">Vous êtes *</Label>
                    <RadioGroup 
                      value={formData.profilType} 
                      onValueChange={v => {
                        handleInputChange('profilType', v);
                        handleInputChange('discipline', '');
                        handleInputChange('niveauPratique', '');
                        handleInputChange('niveauPratiqueAutre', '');
                      }}
                      className="grid grid-cols-2 gap-4"
                    >
                      <Label
                        htmlFor="artistique"
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.profilType === 'artistique' 
                            ? 'border-primary bg-primary/10' 
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <RadioGroupItem value="artistique" id="artistique" />
                        <div className="flex items-center gap-3">
                          <Palette className="w-6 h-6 text-primary" />
                          <div>
                            <p className="font-medium text-foreground">Artiste</p>
                            <p className="text-xs text-muted-foreground">Danse, musique, théâtre...</p>
                          </div>
                        </div>
                      </Label>
                      <Label
                        htmlFor="sportif"
                        className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.profilType === 'sportif' 
                            ? 'border-primary bg-primary/10' 
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <RadioGroupItem value="sportif" id="sportif" />
                        <div className="flex items-center gap-3">
                          <Trophy className="w-6 h-6 text-primary" />
                          <div>
                            <p className="font-medium text-foreground">Sportif</p>
                            <p className="text-xs text-muted-foreground">Tennis, football, golf...</p>
                          </div>
                        </div>
                      </Label>
                    </RadioGroup>
                  </div>

                  {/* Discipline selection - Free text input */}
                  {formData.profilType && (
                    <div>
                      <Label htmlFor="discipline">Votre discipline *</Label>
                      <Input
                        id="discipline"
                        value={formData.discipline}
                        onChange={e => handleInputChange('discipline', e.target.value)}
                        placeholder="Ex: Tennis, Piano, Danse contemporaine..."
                        required
                      />
                    </div>
                  )}

                  {/* Practice level */}
                  {formData.profilType && (
                    <div className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="niveauPratique">Niveau actuel *</Label>
                          <Select value={formData.niveauPratique} onValueChange={v => {
                            handleInputChange('niveauPratique', v);
                            if (v !== 'autre') handleInputChange('niveauPratiqueAutre', '');
                          }}>
                            <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                            <SelectContent>
                              {(formData.profilType === 'sportif' ? niveauxSportifs : niveauxArtistiques).map(n => (
                                <SelectItem key={n.value} value={n.value}>{n.label}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="heuresPratiqueSemaine">Heures de pratique / semaine *</Label>
                          <Input
                            id="heuresPratiqueSemaine"
                            type="number"
                            min="0"
                            max="60"
                            value={formData.heuresPratiqueSemaine}
                            onChange={e => handleInputChange('heuresPratiqueSemaine', e.target.value)}
                            placeholder="Ex: 15"
                          />
                        </div>
                      </div>
                      {formData.profilType === 'artistique' && formData.niveauPratique === 'autre' && (
                        <div>
                          <Label htmlFor="niveauPratiqueAutre">Précisez votre niveau ou établissement *</Label>
                          <Input
                            id="niveauPratiqueAutre"
                            value={formData.niveauPratiqueAutre}
                            onChange={e => handleInputChange('niveauPratiqueAutre', e.target.value)}
                            placeholder="Ex: École de musique municipale, cours privés..."
                            required
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Education info for School Talents */}
                  <div className="pt-4 border-t border-border">
                    <h3 className="text-lg font-medium text-foreground mb-4">Informations scolaires</h3>
                    
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="lycee">Lycée d'origine *</Label>
                        <Input
                          id="lycee"
                          value={formData.lycee}
                          onChange={e => handleInputChange('lycee', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="ville">Ville *</Label>
                        <Input
                          id="ville"
                          value={formData.ville}
                          onChange={e => handleInputChange('ville', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Questions motivationnelles School Talents */}
                  <div className="pt-4 border-t border-border space-y-5">
                    <h3 className="text-lg font-medium text-foreground">Questions de motivation</h3>
                    
                    <div>
                      <Label htmlFor="motivationWeid">
                        Expliquez pourquoi vous souhaitez rejoindre WeiD School Talents ? *
                      </Label>
                      <Textarea
                        id="motivationWeid"
                        value={formData.motivationWeid}
                        onChange={e => handleInputChange('motivationWeid', e.target.value)}
                        rows={12}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="equilibreEtudesPratique">
                        Comment gérez-vous actuellement l'équilibre entre vos études et vos engagements sportifs ou artistiques ? *
                      </Label>
                      <Textarea
                        id="equilibreEtudesPratique"
                        value={formData.equilibreEtudesPratique}
                        onChange={e => handleInputChange('equilibreEtudesPratique', e.target.value)}
                        rows={12}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="enseignementDebutant">
                        Si vous deviez enseigner une chose que vous avez apprise dans votre parcours sportif ou artistique à un jeune débutant, quelle serait-elle et pourquoi ? *
                      </Label>
                      <Textarea
                        id="enseignementDebutant"
                        value={formData.enseignementDebutant}
                        onChange={e => handleInputChange('enseignementDebutant', e.target.value)}
                        rows={12}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="objectifsDiscipline">
                        Quels sont vos objectifs à court et à long terme dans votre discipline sportive ou artistique ? *
                      </Label>
                      <Textarea
                        id="objectifsDiscipline"
                        value={formData.objectifsDiscipline}
                        onChange={e => handleInputChange('objectifsDiscipline', e.target.value)}
                        rows={12}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="objectifsAcademiques">
                        Quels sont vos objectifs académiques ? *
                      </Label>
                      <Textarea
                        id="objectifsAcademiques"
                        value={formData.objectifsAcademiques}
                        onChange={e => handleInputChange('objectifsAcademiques', e.target.value)}
                        rows={12}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="qualiteAtout">
                        Quelle qualité exploitez-vous dans la pratique de votre activité artistique ou sportive qui pourrait, selon vous, constituer un atout dans votre parcours professionnel ? *
                      </Label>
                      <Textarea
                        id="qualiteAtout"
                        value={formData.qualiteAtout}
                        onChange={e => handleInputChange('qualiteAtout', e.target.value)}
                        rows={12}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="complementInfo">
                        Avez-vous un complément d'information à apporter au sujet de votre candidature ?
                      </Label>
                      <Textarea
                        id="complementInfo"
                        value={formData.complementInfo}
                        onChange={e => handleInputChange('complementInfo', e.target.value)}
                        rows={8}
                        placeholder="Cette question est facultative. Vous pouvez y ajouter toute information que vous jugez pertinente pour votre candidature."
                      />
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => handleStepChange(1)}>
                      Retour
                    </Button>
                    <Button type="button" onClick={() => handleStepChange(3)}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 3: Documents */}
              {step === 3 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Documents
                  </h2>

                  {/* Show already uploaded bulletins indicator */}
                  {uploadedBulletinsUrls.length > 0 && (
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                      <p className="text-sm text-primary font-medium flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        {uploadedBulletinsUrls.length} bulletin{uploadedBulletinsUrls.length > 1 ? 's' : ''} déjà envoyé{uploadedBulletinsUrls.length > 1 ? 's' : ''}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Vous pouvez conserver ces fichiers ou en télécharger de nouveaux pour les remplacer.
                      </p>
                    </div>
                  )}

                  <div>
                    <Label className="mb-2 block">
                      {isEcgCube ? 'Bulletins de classe préparatoire (2 derniers) *' : 'Bulletins scolaires (5 derniers bulletins) *'}
                    </Label>
                    <p className="text-xs text-muted-foreground mb-3">
                      {isEcgCube
                        ? 'Joignez vos deux derniers bulletins de classe préparatoire.'
                        : 'Indiquez vos 5 derniers bulletins disponibles. Les intitulés ci-dessous sont des exemples adaptés à votre niveau ; si votre parcours est différent, joignez simplement vos 5 bulletins les plus récents.'}
                    </p>
                    <div className="grid gap-3">
                      {(isEcgCube ? [1, 2] : [1, 2, 3, 4, 5]).map((num) => {
                        const bulletinKey = `bulletin${num}` as keyof typeof files;
                        const getBulletinLabels = (niveau: string): string[] => {
                          switch (niveau) {
                            case 'bac+1':
                              return [
                                'Bulletin 1 (Post-bac — dernier bulletin disponible) *',
                                'Bulletin 2 (Post-bac — bulletin précédent) *',
                                'Bulletin 3 (Terminale — dernier bulletin disponible) *',
                                'Bulletin 4 (Terminale — bulletin précédent) *',
                                'Bulletin 5 (Première — dernier bulletin disponible) *',
                              ];
                            case 'cube':
                              return [
                                'Bulletin 1 (Prépa — dernier bulletin trimestriel/semestriel) *',
                                'Bulletin 2 (Prépa — bulletin précédent) *',
                                'Bulletin 3 (Prépa — bulletin antérieur) *',
                                'Bulletin 4 (Terminale — dernier bulletin disponible) *',
                                'Bulletin 5 (Terminale — bulletin précédent) *',
                              ];
                            case 'bac-obtenu':
                              return [
                                'Bulletin 1 (Terminale - 3e trimestre) *',
                                'Bulletin 2 (Terminale - 2e trimestre) *',
                                'Bulletin 3 (Terminale - 1er trimestre) *',
                                'Bulletin 4 (Première - 3e trimestre) *',
                                'Bulletin 5 (Première - 2e trimestre) *',
                              ];
                            case 'terminale':
                            default:
                              return [
                                'Bulletin 1 (Terminale - 1er trimestre ou semestre) *',
                                'Bulletin 2 (Terminale - 2e trimestre ou Première - 3e) *',
                                'Bulletin 3 (Première - 2e trimestre) *',
                                'Bulletin 4 (Première - 1er trimestre) *',
                                'Bulletin 5 (Seconde - 3e trimestre) *',
                              ];
                          }
                        };
                        const bulletinLabels = getBulletinLabels(formData.niveau);
                        const hasUploadedFile = uploadedBulletinsUrls[num - 1];
                        const hasNewFile = files[bulletinKey];
                        
                        return (
                          <div key={num} className={`border-2 border-dashed rounded-xl p-4 text-center ${
                            hasUploadedFile && !hasNewFile ? 'border-primary/50 bg-primary/5' : 'border-border'
                          }`}>
                            <div className="flex items-center justify-between gap-4">
                              <span className="text-sm text-muted-foreground text-left flex-1">
                                {bulletinLabels[num - 1]}
                              </span>
                              <Input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={e => setFiles(prev => ({
                                  ...prev,
                                  [bulletinKey]: e.target.files?.[0] || null,
                                }))}
                                className="hidden"
                                id={`bulletin-${num}`}
                              />
                              <Button type="button" variant="outline" size="sm" asChild className="shrink-0">
                                <label htmlFor={`bulletin-${num}`} className="cursor-pointer">
                                  {hasNewFile ? 'Changer' : hasUploadedFile ? 'Remplacer' : 'Sélectionner'}
                                </label>
                              </Button>
                            </div>
                            {hasNewFile && (
                              <p className="mt-2 text-sm text-primary text-left">
                                ✓ {(files[bulletinKey] as File).name}
                              </p>
                            )}
                            {hasUploadedFile && !hasNewFile && (
                              <p className="mt-2 text-sm text-primary text-left flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Déjà envoyé
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Copies section - Only for ECG/MPSI */}
                  {!isSchoolTalents && getRequiredCopies().length > 0 && (
                    <div>
                      {/* Show already uploaded copies indicator */}
                      {uploadedCopiesUrls.length > 0 && (
                        <div className="mb-3 p-4 rounded-xl bg-primary/10 border border-primary/20">
                          <p className="text-sm text-primary font-medium flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            {uploadedCopiesUrls.length} copie{uploadedCopiesUrls.length > 1 ? 's' : ''} déjà envoyée{uploadedCopiesUrls.length > 1 ? 's' : ''}
                          </p>
                        </div>
                      )}
                      
                      <Label className="mb-3 block">
                        Copies requises *
                      </Label>
                      <div className="grid gap-3">
                        {getRequiredCopies().map((copy, index) => {
                          const copyKey = copy.key as keyof typeof files;
                          const hasUploadedCopy = uploadedCopiesUrls[index];
                          const hasNewCopy = files[copyKey];
                          
                          return (
                            <div key={copy.key} className={`border-2 border-dashed rounded-xl p-4 text-center ${
                              hasUploadedCopy && !hasNewCopy ? 'border-primary/50 bg-primary/5' : 'border-border'
                            }`}>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-sm text-muted-foreground text-left flex-1">
                                  {copy.label} *
                                </span>
                                <Input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png"
                                  onChange={e => setFiles(prev => ({
                                    ...prev,
                                    [copyKey]: e.target.files?.[0] || null,
                                  }))}
                                  className="hidden"
                                  id={copy.key}
                                />
                                <Button type="button" variant="outline" size="sm" asChild className="shrink-0">
                                  <label htmlFor={copy.key} className="cursor-pointer">
                                    {hasNewCopy ? 'Changer' : hasUploadedCopy ? 'Remplacer' : 'Sélectionner'}
                                  </label>
                                </Button>
                              </div>
                              {hasNewCopy && (
                                <p className="mt-2 text-sm text-primary text-left">
                                  ✓ {(files[copyKey] as File).name}
                                </p>
                              )}
                              {hasUploadedCopy && !hasNewCopy && (
                                <p className="mt-2 text-sm text-primary text-left flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" />
                                  Déjà envoyé
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      {formData.program === 'prepa-ecg' && (
                        <p className="mt-3 text-sm text-muted-foreground italic">
                          ℹ️ Si vous n'avez pas de copie de SES ou d'HGG, ajoutez une deuxième copie de philosophie.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Relevé BCE (cubes ECG) ou Document complémentaire (autres) */}
                  <div>
                    <Label className="mb-3 block">
                      {isEcgCube
                        ? 'Relevé de notes BCE *'
                        : isSchoolTalents
                          ? 'Lettres de recommandation (optionnel)'
                          : 'Document complémentaire (optionnel)'}
                    </Label>
                    <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                      <Input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={e => setFiles(prev => ({
                          ...prev,
                          documentComplementaire: e.target.files?.[0] || null,
                        }))}
                        className="hidden"
                        id="documentComplementaire"
                      />
                      <Button type="button" variant="outline" size="sm" asChild>
                        <label htmlFor="documentComplementaire" className="cursor-pointer">
                          {isEcgCube
                            ? 'Sélectionner le relevé de notes BCE'
                            : isSchoolTalents
                              ? 'Sélectionner vos lettres'
                              : 'Sélectionner un document'}
                        </label>
                      </Button>
                      {files.documentComplementaire && (
                        <p className="mt-3 text-sm text-primary">{files.documentComplementaire.name}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => handleStepChange(2)}>
                      Retour
                    </Button>
                    <Button type="button" onClick={() => handleStepChange(4)}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 4: Parents */}
              {step === 4 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Informations du représentant légal
                  </h2>

                  <p className="text-muted-foreground text-sm mb-4">
                    Ces informations sont obligatoires.
                  </p>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="parent1Civilite">Civilité *</Label>
                      <Select value={formData.parent1Civilite} onValueChange={v => handleInputChange('parent1Civilite', v)}>
                        <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="M.">M.</SelectItem>
                          <SelectItem value="Mme">Mme</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="parent1Prenom">Prénom *</Label>
                      <Input
                        id="parent1Prenom"
                        value={formData.parent1Prenom}
                        onChange={e => handleInputChange('parent1Prenom', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="parent1Nom">Nom *</Label>
                      <Input
                        id="parent1Nom"
                        value={formData.parent1Nom}
                        onChange={e => handleInputChange('parent1Nom', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="parent1Email">Email *</Label>
                      <Input
                        id="parent1Email"
                        type="email"
                        value={formData.parent1Email}
                        onChange={e => handleInputChange('parent1Email', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="parent1Telephone">Téléphone *</Label>
                      <Input
                        id="parent1Telephone"
                        type="tel"
                        value={formData.parent1Telephone}
                        onChange={e => handleInputChange('parent1Telephone', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button type="button" variant="outline" onClick={() => handleStepChange(3)}>
                      Retour
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Envoi en cours...' : 'Envoyer ma candidature'}
                    </Button>
                  </div>
                </div>
              )}

              {/* Auto-save indicator */}
              {step >= 1 && contactId && candidatureId && (
                <div className="mt-6 text-center text-xs text-muted-foreground">
                  {isAutoSaving ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                      Sauvegarde automatique...
                    </span>
                  ) : lastSavedAt ? (
                    <span>
                      Dernière sauvegarde à {lastSavedAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  ) : null}
                </div>
              )}
            </motion.div>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Candidature;
