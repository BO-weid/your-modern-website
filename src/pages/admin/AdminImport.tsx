import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, AlertTriangle, ArrowRight, Download, Users, GraduationCap, Briefcase, Calendar, MessageSquare, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface ParsedRow {
  [key: string]: string;
}

interface ImportResult {
  created: number;
  updated: number;
  errors: string[];
}

type ImportType = 'contacts' | 'candidatures' | 'recrutement' | 'nous_rencontrer' | 'brochures';

const importTypes: { value: ImportType; label: string; description: string; icon: typeof Users }[] = [
  { value: 'contacts', label: 'Contacts', description: 'Liste de contacts généraux', icon: Users },
  { value: 'candidatures', label: 'Candidatures', description: 'Dossiers de candidature aux formations', icon: GraduationCap },
  { value: 'recrutement', label: 'Recrutement', description: 'Candidatures RH / emploi', icon: Briefcase },
  { value: 'nous_rencontrer', label: 'Nous rencontrer', description: 'JPO, assister à un cours, etc. (à dispatcher ensuite)', icon: Calendar },
  { value: 'brochures', label: 'Demandes de brochures', description: 'Téléchargements de brochures', icon: MessageSquare },
];

const columnMappingsByType: Record<ImportType, Record<string, string[]>> = {
  contacts: {
    first_name: ['prénom', 'prenom', 'firstname', 'first_name', 'first name'],
    last_name: ['nom', 'lastname', 'last_name', 'last name', 'nom de famille'],
    email: ['email', 'e-mail', 'mail', 'courriel'],
    phone: ['téléphone', 'telephone', 'phone', 'tel', 'mobile', 'portable'],
    civilite: ['civilité', 'civilite', 'title', 'titre'],
    ville: ['ville', 'city'],
    code_postal: ['code postal', 'codepostal', 'code_postal', 'cp', 'zipcode', 'zip'],
    lycee_origine: ['lycée', 'lycee', 'établissement', 'etablissement', 'school'],
    classe: ['classe', 'class', 'niveau'],
    date_naissance: ['date de naissance', 'date_naissance', 'dob', 'birth', 'birthday'],
    first_interaction_at: ['date de soumission', 'date soumission', 'submitted_at', 'submitted', 'date création', 'created_at', 'date', 'horodatage', 'timestamp'],
    source: ['source', 'origine', 'provenance'],
    notes: ['notes', 'commentaires', 'comments', 'remarques'],
  },
  candidatures: {
    // Identifiants Tally
    tally_submission_id: ['submission id', 'submission_id'],
    submitted_at: ['submitted at', 'submitted_at', 'date soumission', 'horodatage'],
    
    // Contact info
    first_name: ['prénom', 'prenom', 'firstname', 'first_name', 'prénom de l\'élève'],
    last_name: ['nom', 'lastname', 'last_name', 'nom de l\'élève', 'nom de famille'],
    email: ['email', 'e-mail', 'mail', 'email de l\'élève', 'adresse mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel', 'mobile', 'téléphone de l\'élève'],
    civilite: ['civilité', 'civilite', 'titre'],
    date_naissance: ['date de naissance', 'date_naissance', 'dob', 'né(e) le'],
    ville: ['ville', 'city'],
    code_postal: ['code postal', 'code_postal', 'cp'],
    
    // Formation info
    program: ['pour quelle formation candidatez-vous', 'formation', 'programme', 'program', 'filière', 'filiere', 'formation souhaitée'],
    niveau: ['classe souhaitée', 'niveau', 'level', 'année', 'annee', 'niveau d\'entrée'],
    specialites: ['options et spécialités', 'spécialités', 'specialites', 'specialties', 'spé', 'enseignement de spécialité'],
    majeures: ['majeures', 'majeure', 'majors', 'choix majeures'],
    lycee_origine: ['etablissement actuel', 'établissement actuel', 'lycée', 'lycee', 'établissement', 'lycée d\'origine'],
    classe: ['classe', 'class', 'niveau actuel', 'classe actuelle'],
    lv1: ['langue vivante a', 'lv1', 'langue 1', 'première langue'],
    lv2: ['langue vivante b', 'lv2', 'langue 2', 'deuxième langue'],
    
    // Orientation
    majeure_orientation: [
      'vers quelle voie souhaitez-vous vous orienter',
      'vers quelle voie souhaitez-vous vous orienter en cpge'
    ],
    
    // FICHIERS - Bulletins (5 max)
    bulletin_1: ['merci de nous communiquer vos 5 derniers bulletins scolaires'],
    bulletin_2: ['untitled file upload field'],
    bulletin_3: ['untitled file upload field_2'],
    bulletin_4: ['untitled file upload field_3'],
    bulletin_5: ['untitled file upload field_4'],
    
    // FICHIERS - Copies bac (2 max)
    copie_1: ['merci de nous transmettre vos copies du baccalauréat'],
    copie_2: ['untitled file upload field_5'],
    
    // Photo identité
    photo_identite: ['photo d\'identité'],
    
    // Motivation (plusieurs questions WeiD Talents)
    motivation_1: ['expliquez en quelques phrases pourquoi vous souhaitez intégrer weid school talents'],
    motivation_2: ['comment gérez-vous actuellement l\'équilibre entre vos études et votre pratique artistique'],
    motivation_3: ['si vous deviez enseigner une chose au monde'],
    motivation_4: ['quels sont vos objectifs à court et à long terme'],
    motivation_5: ['quels sont vos objectifs académiques'],
    motivation_6: ['quelle qualité exploitez-vous'],
    motivation_simple: ['motivation', 'lettre', 'pourquoi', 'commentaires motivation', 'projet', 'message'],
    
    // Parents - Tally avec colonnes dupliquées
    parent1_civilite: ['civilité_1', 'civilité parent 1', 'civilite parent 1', 'civilité parent', 'civilité du parent'],
    parent1_prenom: ['prénom_1', 'prénom parent 1', 'prenom parent 1', 'prénom du parent', 'prénom parent'],
    parent1_nom: ['nom_1', 'nom parent 1', 'nom du parent', 'nom parent'],
    parent1_email: ['adresse mail_1', 'email_1', 'email parent 1', 'email parent', 'e-mail parent', 'mail parent'],
    parent1_telephone: ['téléphone_1', 'téléphone parent 1', 'tel parent 1', 'téléphone parent', 'portable parent'],
    parent1_ville: ['ville_1', 'ville parent 1', 'ville parent'],
    parent1_code_postal: ['code postal_1', 'code postal parent 1', 'cp parent 1', 'code postal parent'],
    
    parent2_civilite: ['civilité_2', 'civilité parent 2', 'civilite parent 2'],
    parent2_prenom: ['prénom_2', 'prénom parent 2', 'prenom parent 2'],
    parent2_nom: ['nom_2', 'nom parent 2'],
    parent2_email: ['adresse mail_2', 'email_2', 'email parent 2', 'e-mail parent 2'],
    parent2_telephone: ['téléphone_2', 'téléphone parent 2', 'tel parent 2'],
    parent2_ville: ['ville_2', 'ville parent 2'],
    parent2_code_postal: ['code postal_2', 'code postal parent 2', 'cp parent 2'],
    
    // Autres
    comments: ['avez-vous d\'autres commentaires', 'commentaires', 'comments'],
    source: ['comment nous avez-vous connu', 'source', 'origine'],
    
    // Status
    status: ['statut', 'status', 'état'],
  },
  recrutement: {
    first_name: ['prénom', 'prenom', 'firstname'],
    last_name: ['nom', 'lastname', 'last_name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel'],
    first_interaction_at: ['date de soumission', 'date soumission', 'submitted_at', 'horodatage', 'timestamp'],
    position_type: ['poste', 'position', 'type de poste', 'emploi'],
    qualifications: ['qualifications', 'diplômes', 'diplomes', 'formation'],
    motivation: ['motivation', 'lettre', 'pourquoi'],
    status: ['statut', 'status'],
  },
  nous_rencontrer: {
    // Contact info - exact column names from CSV
    first_name: ['prénom', 'prenom', 'firstname', 'first_name'],
    last_name: ['nom', 'lastname', 'last_name', 'nom de famille'],
    email: ['email', 'e-mail', 'mail', 'courriel', 'adresse mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel', 'mobile', 'portable'],
    civilite: ['civilité', 'civilite', 'titre'],
    ville: ['ville', 'city'],
    code_postal: ['code postal', 'code_postal', 'cp'],
    lycee_origine: ['lycée', 'lycee', 'établissement', 'lycée d\'origine'],
    
    // Classe et profil - exact column names
    classe: ['en quelle classe êtes-vous, ou votre enfant ?', 'en quelle classe êtes-vous ou votre enfant ?', 'en quelle classe est votre enfant ?', 'classe', 'class', 'niveau', 'niveau actuel'],
    profil: ['sélectionnez votre profil', 'profil', 'profile', 'type', 'type de personne'],
    
    // Dates et événements - "submitted at" pour la date de soumission
    first_interaction_at: ['submitted at', 'date de soumission', 'date soumission', 'submitted_at', 'horodatage', 'timestamp'],
    
    // IMPORTANT: Colonne 2 = event_type (type de besoin: JPO, Assister à un cours, etc.)
    // IMPORTANT: Colonne 3 = needs_expressed (la date JPO choisie: "Journée Portes Ouvertes - Samedi 29 novembre 2025")
    event_type: ['sélectionnez votre besoin', 'besoins', 'type de besoin', 'type événement', 'type', 'jpo', 'cours', 'type de rencontre'],
    needs_expressed: ['sélectionnez la date à laquelle vous souhaitez vous inscrire, ainsi que la filière qui vous intéresse :', 'sélectionnez la date à laquelle vous souhaitez vous inscrire', 'date jpo', 'créneau jpo', 'date événement', 'créneau'],
    
    // Programme - colonne 4
    program: ['quelle est la formation qui vous intéresse (plusieurs choix possibles)', 'quelle est la formation qui vous intéresse ?', 'quelle est la formation qui vous intéresse', 'formation', 'programme', 'program', 'intérêt', 'formation souhaitée'],
    
    // Nombre de places - colonne 5
    nb_places: ['nombre de place(s)', 'nombre de places', 'places', 'nb places'],
    
    // Commentaires - dernière colonne
    comments: ['avez-vous des commentaires ou précisions concernant votre demande ?', 'avez-vous des commentaires ou précisions concernant votre demande', 'commentaires', 'comments', 'remarques', 'message'],
    
    // Parent info - colonnes dupliquées deviennent prénom_1, nom_1, téléphone_1
    parent_civilite: ['civilité_1', 'civilité parent', 'civilite parent'],
    parent_prenom: ['prénom_1', 'prénom parent', 'prenom parent'],
    parent_nom: ['nom_1', 'nom parent'],
    parent_email: ['adresse mail_1', 'email_1', 'email parent', 'e-mail parent'],
    parent_telephone: ['téléphone_1', 'téléphone parent', 'tel parent'],
  },
  brochures: {
    first_name: ['prénom', 'prenom', 'firstname'],
    last_name: ['nom', 'lastname', 'last_name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel'],
    first_interaction_at: ['date de soumission', 'date soumission', 'submitted_at', 'horodatage', 'timestamp'],
    program: ['formation', 'programme', 'program', 'brochure'],
    classe: ['classe', 'niveau'],
    source: ['source', 'origine', 'provenance'],
  },
};

// Normalise un libellé de programme libre (export CSV·Tally) vers les slugs canoniques
// de l'app (prepa-ecg / prepa-mpsi / prepa-pcsi / school-talents). Ainsi une candidature
// importée est correctement étiquetée dans le CRM au lieu d'afficher la valeur brute.
// Les cas génériques « scientifique » (sans MPSI/PCSI explicite) restent en
// 'prepa-scientifique' : info insuffisante pour trancher → signalé « à préciser » côté CRM.
const normalizeProgramSlug = (raw: string): string => {
  const v = (raw || '').toLowerCase().trim();
  if (!v) return 'Non spécifié';
  if (['prepa-ecg', 'prepa-mpsi', 'prepa-pcsi', 'school-talents'].includes(v)) return v;
  if (v.includes('ecg') || v.includes('commerce')) return 'prepa-ecg';
  if (v.includes('mpsi') || v.includes('mp2i') || /\bmp\b/.test(v)) return 'prepa-mpsi';
  if (v.includes('pcsi') || v.includes('psi') || /\bpc\b/.test(v)) return 'prepa-pcsi';
  if (v.includes('talent')) return 'school-talents';
  if (v.includes('scientifique') || v.includes('ingénieur') || v.includes('ingenieur')) return 'prepa-scientifique';
  return raw.trim(); // valeur inconnue : on conserve le brut tel quel
};

const AdminImport = () => {
  const [importType, setImportType] = useState<ImportType | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'select_type' | 'upload' | 'mapping' | 'preview' | 'result'>('select_type');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [deleteExisting, setDeleteExisting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const columnMappings = importType ? columnMappingsByType[importType] : columnMappingsByType.contacts;

  const parseCSV = (text: string): { headers: string[]; rows: ParsedRow[] } => {
    // Detect delimiter from first line
    const firstLineEnd = text.indexOf('\n');
    const firstLine = text.substring(0, firstLineEnd > 0 ? firstLineEnd : text.length);
    const delimiter = firstLine.includes(';') ? ';' : ',';

    // Parse entire CSV handling multiline quoted fields
    const parseFullCSV = (csvText: string): string[][] => {
      const result: string[][] = [];
      let currentRow: string[] = [];
      let currentField = '';
      let inQuotes = false;
      let i = 0;

      while (i < csvText.length) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"') {
          if (inQuotes && nextChar === '"') {
            // Escaped quote
            currentField += '"';
            i += 2;
            continue;
          }
          inQuotes = !inQuotes;
          i++;
          continue;
        }

        if (!inQuotes) {
          if (char === delimiter) {
            currentRow.push(currentField.trim());
            currentField = '';
            i++;
            continue;
          }
          if (char === '\r' && nextChar === '\n') {
            // Windows line ending
            currentRow.push(currentField.trim());
            if (currentRow.some(f => f)) result.push(currentRow);
            currentRow = [];
            currentField = '';
            i += 2;
            continue;
          }
          if (char === '\n') {
            // Unix line ending
            currentRow.push(currentField.trim());
            if (currentRow.some(f => f)) result.push(currentRow);
            currentRow = [];
            currentField = '';
            i++;
            continue;
          }
        }

        currentField += char;
        i++;
      }

      // Don't forget the last field/row
      if (currentField || currentRow.length > 0) {
        currentRow.push(currentField.trim());
        if (currentRow.some(f => f)) result.push(currentRow);
      }

      return result;
    };

    const allRows = parseFullCSV(text);
    if (allRows.length < 2) return { headers: [], rows: [] };

    const rawHeaders = allRows[0];
    const seen = new Map<string, number>();
    const headers = rawHeaders.map((h, idx) => {
      const base = h.toLowerCase().replace(/"/g, '').trim() || `col_${idx + 1}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return count === 0 ? base : `${base}_${count + 1}`;
    });
    
    const rows: ParsedRow[] = [];

    for (let i = 1; i < allRows.length; i++) {
      const values = allRows[i];
      if (values.length === headers.length) {
        const row: ParsedRow = {};
        headers.forEach((header, index) => {
          row[header] = values[index]?.replace(/"/g, '') || '';
        });
        rows.push(row);
      } else if (values.length > 0) {
        // Try to handle rows with different column count (log for debugging)
        console.warn(`Row ${i + 1} has ${values.length} columns, expected ${headers.length}`);
      }
    }

    return { headers, rows };
  };

  const autoDetectMappings = (csvHeaders: string[]): Record<string, string> => {
    const detectedMappings: Record<string, string> = {};
    const usedHeaders = new Set<string>();
    
    // First pass: exact matches only (prioritize exact matches)
    for (const [dbField, possibleNames] of Object.entries(columnMappings)) {
      for (const csvHeader of csvHeaders) {
        if (usedHeaders.has(csvHeader)) continue;
        const normalizedHeader = csvHeader.toLowerCase().trim().replace(/\s+/g, ' ');
        const exactMatch = possibleNames.some(name => {
          const normalizedName = name.toLowerCase().trim().replace(/\s+/g, ' ');
          return normalizedHeader === normalizedName;
        });
        if (exactMatch) {
          detectedMappings[dbField] = csvHeader;
          usedHeaders.add(csvHeader);
          break;
        }
      }
    }
    
    // Second pass: partial matches for fields not yet matched
    for (const [dbField, possibleNames] of Object.entries(columnMappings)) {
      if (detectedMappings[dbField]) continue; // Already matched
      for (const csvHeader of csvHeaders) {
        if (usedHeaders.has(csvHeader)) continue;
        const normalizedHeader = csvHeader.toLowerCase().trim().replace(/\s+/g, ' ');
        const partialMatch = possibleNames.some(name => {
          const normalizedName = name.toLowerCase().trim().replace(/\s+/g, ' ');
          return normalizedHeader.includes(normalizedName);
        });
        if (partialMatch) {
          detectedMappings[dbField] = csvHeader;
          usedHeaders.add(csvHeader);
          break;
        }
      }
    }
    
    return detectedMappings;
  };

  const handleFile = useCallback((selectedFile: File) => {
    if (!selectedFile.name.endsWith('.csv')) {
      toast.error('Veuillez sélectionner un fichier CSV');
      return;
    }

    setFile(selectedFile);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const { headers: csvHeaders, rows } = parseCSV(text);
      
      if (csvHeaders.length === 0) {
        toast.error('Le fichier est vide ou mal formaté');
        return;
      }

      setHeaders(csvHeaders);
      setParsedData(rows);
      setMappings(autoDetectMappings(csvHeaders));
      setStep('mapping');
    };
    reader.readAsText(selectedFile, 'UTF-8');
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const deleteExistingData = async () => {
    if (importType === 'nous_rencontrer') {
      // Delete all interactions from this school year for "nous_rencontrer" type
      const schoolYearStart = new Date();
      schoolYearStart.setMonth(schoolYearStart.getMonth() >= 8 ? 8 : 8 - 12);
      schoolYearStart.setDate(1);
      if (schoolYearStart.getMonth() === 8 - 12) {
        schoolYearStart.setFullYear(schoolYearStart.getFullYear() - 1);
      }
      
      const { error } = await supabase
        .from('interactions')
        .delete()
        .eq('interaction_type', 'nous_rencontrer')
        .gte('created_at', schoolYearStart.toISOString());
      
      if (error) throw error;
      return true;
    }
    return false;
  };

  const doImport = async () => {
    if (!mappings.email) {
      toast.error("Le champ email est obligatoire pour l'import");
      return;
    }

    setIsImporting(true);
    const result: ImportResult = { created: 0, updated: 0, errors: [] };

    // Delete existing data if option is checked
    if (deleteExisting && importType === 'nous_rencontrer') {
      try {
        setIsDeleting(true);
        await deleteExistingData();
        toast.success("Anciennes données supprimées");
      } catch (error: any) {
        toast.error("Erreur lors de la suppression : " + error.message);
        setIsImporting(false);
        setIsDeleting(false);
        return;
      }
      setIsDeleting(false);
    }

    for (const row of parsedData) {
      try {
        const email = row[mappings.email]?.trim().toLowerCase();
        if (!email) {
          result.errors.push(`Ligne ignorée : email manquant`);
          continue;
        }

        // Check if contact exists
        const { data: existing } = await supabase
          .from('contacts')
          .select('id')
          .eq('email', email)
          .maybeSingle();

        const contactData: Record<string, any> = {
          email,
          first_name: row[mappings.first_name]?.trim() || 'Inconnu',
          last_name: row[mappings.last_name]?.trim() || 'Inconnu',
        };

        // Add optional fields if mapped
        if (mappings.phone) contactData.phone = row[mappings.phone]?.trim();
        if (mappings.civilite) contactData.civilite = row[mappings.civilite]?.trim();
        if (mappings.ville) contactData.ville = row[mappings.ville]?.trim();
        if (mappings.code_postal) contactData.code_postal = row[mappings.code_postal]?.trim();
        if (mappings.lycee_origine) contactData.lycee_origine = row[mappings.lycee_origine]?.trim();
        if (mappings.classe) contactData.classe = row[mappings.classe]?.trim();
        if (mappings.source) contactData.source = row[mappings.source]?.trim() || importType;
        if (mappings.notes) contactData.notes = row[mappings.notes]?.trim();
        if (mappings.lv1) contactData.lv1 = row[mappings.lv1]?.trim();
        if (mappings.lv2) contactData.lv2 = row[mappings.lv2]?.trim();
        if (mappings.profil) contactData.profil = row[mappings.profil]?.trim();
        if (mappings.date_naissance) {
          const dateStr = row[mappings.date_naissance]?.trim();
          if (dateStr) {
            let parsedDate;
            if (dateStr.includes('/')) {
              const [day, month, year] = dateStr.split('/');
              parsedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            } else {
              parsedDate = dateStr;
            }
            contactData.date_naissance = parsedDate;
          }
        }
        
        // Handle submission date (first_interaction_at)
        if (mappings.first_interaction_at) {
          const dateStr = row[mappings.first_interaction_at]?.trim();
          if (dateStr) {
            let parsedDate;
            // Handle various date formats
            if (dateStr.includes('/')) {
              const parts = dateStr.split('/');
              if (parts.length === 3) {
                const [day, month, year] = parts;
                parsedDate = `${year.length === 2 ? '20' + year : year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
              }
            } else if (dateStr.includes('-')) {
              parsedDate = dateStr;
            } else if (dateStr.includes(' ')) {
              // Handle datetime format like "2024-01-15 14:30:00"
              parsedDate = dateStr;
            }
            if (parsedDate) {
              contactData.first_interaction_at = parsedDate;
            }
          }
        }
        let contactId: string;

        if (existing) {
          // Update existing contact
          const { error } = await supabase
            .from('contacts')
            .update(contactData as any)
            .eq('id', existing.id);

          if (error) throw error;
          contactId = existing.id;
          result.updated++;
        } else {
          // Create new contact
          contactData.status = 'new';
          const { data: newContact, error } = await supabase
            .from('contacts')
            .insert(contactData as any)
            .select('id')
            .single();

          if (error) throw error;
          contactId = newContact.id;
          result.created++;
        }

        // Create related records based on import type
        if (importType === 'candidatures') {
          // Une candidature importée correspond à une soumission existante (export
          // CSV·Tally) : on la marque COMPLÈTE par défaut (status + submitted_at).
          // Sinon submitted_at reste null et toutes les candidatures importées
          // s'afficheraient « Partielle » à vie dans le CRM.
          const candidatureData: Record<string, any> = {
            contact_id: contactId,
            program: normalizeProgramSlug(row[mappings.program]?.trim() || ''),
            status: 'complete',
            submitted_at: new Date().toISOString(),
          };
          if (mappings.niveau) candidatureData.niveau = row[mappings.niveau]?.trim();
          if (mappings.specialites) candidatureData.specialites = row[mappings.specialites]?.split(',').map((s: string) => s.trim());
          if (mappings.majeures) candidatureData.majeures = row[mappings.majeures]?.split(',').map((s: string) => s.trim());
          
          // Tally submission ID
          if (mappings.tally_submission_id) {
            candidatureData.tally_submission_id = row[mappings.tally_submission_id]?.trim();
          }
          
          // Collect bulletins URLs (up to 5)
          const bulletinsUrls: string[] = [];
          ['bulletin_1', 'bulletin_2', 'bulletin_3', 'bulletin_4', 'bulletin_5'].forEach(key => {
            if (mappings[key]) {
              const url = row[mappings[key]]?.trim();
              if (url && url.startsWith('http')) {
                bulletinsUrls.push(url);
              }
            }
          });
          if (bulletinsUrls.length > 0) {
            candidatureData.bulletins_urls = bulletinsUrls;
          }
          
          // Collect copies bac URLs (up to 2)
          const copiesUrls: string[] = [];
          ['copie_1', 'copie_2'].forEach(key => {
            if (mappings[key]) {
              const url = row[mappings[key]]?.trim();
              if (url && url.startsWith('http')) {
                copiesUrls.push(url);
              }
            }
          });
          if (copiesUrls.length > 0) {
            candidatureData.copies_bac_urls = copiesUrls;
          }
          
          // Concatenate motivation parts from multiple fields
          const motivationParts: string[] = [];
          ['motivation_1', 'motivation_2', 'motivation_3', 'motivation_4', 'motivation_5', 'motivation_6'].forEach(key => {
            if (mappings[key]) {
              const text = row[mappings[key]]?.trim();
              if (text) motivationParts.push(text);
            }
          });
          // Also check simple motivation field
          if (mappings.motivation_simple) {
            const text = row[mappings.motivation_simple]?.trim();
            if (text) motivationParts.push(text);
          }
          if (motivationParts.length > 0) {
            candidatureData.motivation = motivationParts.join('\n\n---\n\n');
          }
          
          await supabase.from('candidatures').insert(candidatureData as any);

          // Create parent 1 record if info provided
          if (mappings.parent1_email || mappings.parent1_prenom || mappings.parent1_nom) {
            const parent1Data: Record<string, any> = {
              contact_id: contactId,
              relation: 'parent1',
            };
            if (mappings.parent1_civilite) parent1Data.civilite = row[mappings.parent1_civilite]?.trim();
            if (mappings.parent1_prenom) parent1Data.prenom = row[mappings.parent1_prenom]?.trim();
            if (mappings.parent1_nom) parent1Data.nom = row[mappings.parent1_nom]?.trim();
            if (mappings.parent1_email) parent1Data.email = row[mappings.parent1_email]?.trim();
            if (mappings.parent1_telephone) parent1Data.telephone = row[mappings.parent1_telephone]?.trim();
            if (mappings.parent1_ville) parent1Data.ville = row[mappings.parent1_ville]?.trim();
            if (mappings.parent1_code_postal) parent1Data.code_postal = row[mappings.parent1_code_postal]?.trim();
            
            if (parent1Data.prenom || parent1Data.nom || parent1Data.email) {
              await supabase.from('parents').insert(parent1Data as any);
            }
          }

          // Create parent 2 record if info provided
          if (mappings.parent2_email || mappings.parent2_prenom || mappings.parent2_nom) {
            const parent2Data: Record<string, any> = {
              contact_id: contactId,
              relation: 'parent2',
            };
            if (mappings.parent2_civilite) parent2Data.civilite = row[mappings.parent2_civilite]?.trim();
            if (mappings.parent2_prenom) parent2Data.prenom = row[mappings.parent2_prenom]?.trim();
            if (mappings.parent2_nom) parent2Data.nom = row[mappings.parent2_nom]?.trim();
            if (mappings.parent2_email) parent2Data.email = row[mappings.parent2_email]?.trim();
            if (mappings.parent2_telephone) parent2Data.telephone = row[mappings.parent2_telephone]?.trim();
            if (mappings.parent2_ville) parent2Data.ville = row[mappings.parent2_ville]?.trim();
            if (mappings.parent2_code_postal) parent2Data.code_postal = row[mappings.parent2_code_postal]?.trim();
            
            if (parent2Data.prenom || parent2Data.nom || parent2Data.email) {
              await supabase.from('parents').insert(parent2Data as any);
            }
          }
        } else if (importType === 'recrutement') {
          const hrData: Record<string, any> = {
            contact_id: contactId,
            cv_url: 'import-csv',
            status: 'nouveau',
          };
          if (mappings.position_type) hrData.position_type = row[mappings.position_type]?.trim();
          if (mappings.qualifications) hrData.qualifications = row[mappings.qualifications]?.trim();
          if (mappings.motivation) hrData.motivation = row[mappings.motivation]?.trim();
          
          await supabase.from('hr_applications').insert(hrData as any);
        } else if (importType === 'nous_rencontrer' || importType === 'brochures') {
          const interactionData: Record<string, any> = {
            contact_id: contactId,
            interaction_type: importType === 'brochures' ? 'brochure' : 'nous_rencontrer',
          };
          if (mappings.program) interactionData.program = row[mappings.program]?.trim();
          if (mappings.event_type) interactionData.event_type = row[mappings.event_type]?.trim();
          if (mappings.needs_expressed) interactionData.needs_expressed = row[mappings.needs_expressed]?.trim();
          
          // Combine nb_places with comments if present
          let commentsText = '';
          if (mappings.nb_places) {
            const nbPlaces = row[mappings.nb_places]?.trim();
            if (nbPlaces && nbPlaces !== '1') {
              commentsText = `${nbPlaces} places réservées`;
            }
          }
          if (mappings.comments) {
            const userComments = row[mappings.comments]?.trim();
            if (userComments) {
              commentsText = commentsText ? `${commentsText} | ${userComments}` : userComments;
            }
          }
          if (commentsText) interactionData.comments = commentsText;
          
          await supabase.from('interactions').insert(interactionData as any);

          // Create parent record if parent info provided
          if (mappings.parent_email || mappings.parent_prenom || mappings.parent_nom) {
            const parentData: Record<string, any> = {
              contact_id: contactId,
              relation: 'parent1',
            };
            if (mappings.parent_civilite) parentData.civilite = row[mappings.parent_civilite]?.trim();
            if (mappings.parent_prenom) parentData.prenom = row[mappings.parent_prenom]?.trim();
            if (mappings.parent_nom) parentData.nom = row[mappings.parent_nom]?.trim();
            if (mappings.parent_email) parentData.email = row[mappings.parent_email]?.trim();
            if (mappings.parent_telephone) parentData.telephone = row[mappings.parent_telephone]?.trim();
            
            if (parentData.prenom || parentData.nom || parentData.email) {
              await supabase.from('parents').insert(parentData as any);
            }
          }
        }
      } catch (error: any) {
        result.errors.push(`Erreur: ${error.message}`);
      }
    }

    setImportResult(result);
    setStep('result');
    setIsImporting(false);
    
    if (result.errors.length === 0) {
      toast.success(`Import terminé : ${result.created} créés, ${result.updated} mis à jour`);
    } else {
      toast.warning(`Import terminé avec ${result.errors.length} erreurs`);
    }
  };

  const resetImport = () => {
    setImportType(null);
    setFile(null);
    setParsedData([]);
    setHeaders([]);
    setMappings({});
    setStep('select_type');
    setImportResult(null);
  };

  const downloadTemplate = () => {
    const templates: Record<ImportType, { headers: string[]; row: string[] }> = {
      contacts: {
        headers: ['civilite', 'prenom', 'nom', 'email', 'telephone', 'ville', 'code_postal', 'lycee', 'classe', 'date de soumission', 'source', 'notes'],
        row: ['M', 'Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', 'Paris', '75001', 'Lycée Henri IV', 'Terminale', '01/01/2024', 'website', ''],
      },
      candidatures: {
        headers: ['Submission ID', 'Submitted at', 'Civilité', 'Prénom', 'Nom', 'Email', 'Téléphone', 'Date de naissance', 'Ville', 'Code postal', 'Etablissement actuel', 'Classe', 'Formation', 'Niveau', 'Options et spécialités', 'LV1', 'LV2', 'Bulletin 1 URL', 'Bulletin 2 URL', 'Bulletin 3 URL', 'Bulletin 4 URL', 'Bulletin 5 URL', 'Copie Bac 1 URL', 'Copie Bac 2 URL', 'Motivation', 'Civilité Parent 1', 'Prénom Parent 1', 'Nom Parent 1', 'Email Parent 1', 'Tél Parent 1', 'Civilité Parent 2', 'Prénom Parent 2', 'Nom Parent 2', 'Email Parent 2', 'Tél Parent 2', 'Commentaires', 'Source'],
        row: ['abc123', '2024-03-15 10:30:00', 'M', 'Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', '01/01/2007', 'Paris', '75001', 'Lycée Henri IV', 'Terminale', 'Prépa ECG', '1ère année', 'Maths, HGG', 'Anglais', 'Espagnol', 'https://tally.so/...', '', '', '', '', '', '', 'Ma motivation...', 'Mme', 'Marie', 'Dupont', 'marie.dupont@email.com', '0600000001', 'M', 'Pierre', 'Dupont', 'pierre.dupont@email.com', '0600000002', '', 'Website'],
      },
      recrutement: {
        headers: ['prenom', 'nom', 'email', 'telephone', 'date de soumission', 'poste', 'qualifications', 'motivation'],
        row: ['Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', '01/01/2024', 'Professeur', 'Agrégé de mathématiques', 'Ma motivation...'],
      },
      nous_rencontrer: {
        headers: ['civilite', 'prenom', 'nom', 'email', 'code_postal', 'telephone', 'commentaires', 'submitted_at', 'profil', 'classe', 'besoin'],
        row: ['Madame', 'Marie', 'Dupont', 'marie.dupont@email.com', '75001', '0600000000', 'Mon commentaire...', '2024-01-15 14:30:00', 'Je suis élève', 'Terminale', 'Classe préparatoire ECG'],
      },
      brochures: {
        headers: ['prenom', 'nom', 'email', 'telephone', 'date de soumission', 'formation', 'classe', 'source'],
        row: ['Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', '01/01/2024', 'Prépa ECG', 'Terminale', 'website'],
      },
    };
    
    const template = templates[importType || 'contacts'];
    const csvContent = [template.headers.join(';'), template.row.join(';')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `template-import-${importType || 'contacts'}.csv`;
    link.click();
  };

  const steps = ['select_type', 'upload', 'mapping', 'preview', 'result'];
  const stepLabels = ['Type', 'Fichier', 'Colonnes', 'Aperçu', 'Résultat'];

  return (
    <AdminLayout title="Import CSV" description="Importez des contacts depuis un fichier CSV">
      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step === s 
                  ? 'bg-primary text-primary-foreground' 
                  : steps.indexOf(step) > i 
                    ? 'bg-green-500 text-white'
                    : 'bg-muted text-muted-foreground'
              }`}>
                {steps.indexOf(step) > i ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  i + 1
                )}
              </div>
              <span className="text-xs mt-1 text-muted-foreground">{stepLabels[i]}</span>
            </div>
            {i < 4 && <ArrowRight className="w-4 h-4 mx-2 text-muted-foreground" />}
          </div>
        ))}
      </div>

      {/* Step 0: Select Type */}
      {step === 'select_type' && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Quel type de données importez-vous ?</CardTitle>
            <CardDescription>
              Sélectionnez le type de formulaire correspondant à votre fichier CSV
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {importTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    onClick={() => {
                      setImportType(type.value);
                      setStep('upload');
                    }}
                    className={`p-6 rounded-xl border-2 text-left transition-all hover:border-primary hover:bg-primary/5 ${
                      importType === type.value ? 'border-primary bg-primary/10' : 'border-border'
                    }`}
                  >
                    <Icon className="w-8 h-8 mb-3 text-primary" />
                    <h3 className="font-semibold mb-1">{type.label}</h3>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 1: Upload */}
      {step === 'upload' && (
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              {importType && (
                <Badge variant="secondary" className="text-sm">
                  {importTypes.find(t => t.value === importType)?.label}
                </Badge>
              )}
            </div>
            <CardTitle>Télécharger votre fichier</CardTitle>
            <CardDescription>
              Glissez-déposez un fichier CSV ou cliquez pour sélectionner
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
                dragActive 
                  ? 'border-primary bg-primary/10' 
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <input
                type="file"
                accept=".csv"
                onChange={handleFileInput}
                className="hidden"
                id="csv-upload"
              />
              <label htmlFor="csv-upload" className="cursor-pointer">
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">
                  Glissez votre fichier CSV ici
                </p>
                <p className="text-muted-foreground mb-4">
                  ou cliquez pour parcourir vos fichiers
                </p>
                <Button variant="outline" asChild>
                  <span>Sélectionner un fichier</span>
                </Button>
              </label>
            </div>

            <div className="mt-6 flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-primary" />
                <span className="text-sm">Télécharger un modèle CSV pour {importTypes.find(t => t.value === importType)?.label}</span>
              </div>
              <Button variant="outline" size="sm" onClick={downloadTemplate}>
                <Download className="w-4 h-4 mr-2" />
                Télécharger
              </Button>
            </div>

            <div className="mt-4 flex justify-start">
              <Button variant="ghost" onClick={() => setStep('select_type')}>
                ← Changer le type
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Mapping */}
      {step === 'mapping' && (
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              {importType && (
                <Badge variant="secondary" className="text-sm">
                  {importTypes.find(t => t.value === importType)?.label}
                </Badge>
              )}
            </div>
            <CardTitle>Mapper les colonnes</CardTitle>
            <CardDescription>
              Associez les colonnes de votre fichier aux champs de la base de données
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
            {Object.entries(columnMappings).map(([dbField, _]) => {
                const isRequired = dbField === 'email';
                const allLabels: Record<string, string> = {
                  first_name: 'Prénom',
                  last_name: 'Nom',
                  email: 'Email',
                  phone: 'Téléphone',
                  civilite: 'Civilité',
                  ville: 'Ville',
                  code_postal: 'Code postal',
                  lycee_origine: 'Lycée',
                  classe: 'Classe',
                  date_naissance: 'Date de naissance',
                  source: 'Source',
                  notes: 'Notes',
                  program: 'Formation',
                  niveau: 'Niveau',
                  specialites: 'Spécialités',
                  motivation: 'Motivation',
                  status: 'Statut',
                  position_type: 'Type de poste',
                  qualifications: 'Qualifications',
                  event_date: 'Date événement',
                  event_type: 'Type de besoin',
                  needs_expressed: 'Date JPO choisie',
                  comments: 'Commentaires',
                  profil: 'Profil',
                  first_interaction_at: 'Date soumission',
                  nb_places: 'Nombre de places',
                  parent_civilite: 'Civilité parent',
                  parent_prenom: 'Prénom parent',
                  parent_nom: 'Nom parent',
                  parent_email: 'Email parent',
                  parent_telephone: 'Tél. parent',
                  // Candidatures Tally fields
                  tally_submission_id: 'ID Tally',
                  submitted_at: 'Date soumission',
                  majeure_orientation: 'Orientation',
                  bulletin_1: 'Bulletin 1',
                  bulletin_2: 'Bulletin 2',
                  bulletin_3: 'Bulletin 3',
                  bulletin_4: 'Bulletin 4',
                  bulletin_5: 'Bulletin 5',
                  copie_1: 'Copie Bac 1',
                  copie_2: 'Copie Bac 2',
                  photo_identite: 'Photo identité',
                  motivation_1: 'Motivation 1',
                  motivation_2: 'Motivation 2',
                  motivation_3: 'Motivation 3',
                  motivation_4: 'Motivation 4',
                  motivation_5: 'Motivation 5',
                  motivation_6: 'Motivation 6',
                  motivation_simple: 'Motivation',
                  majeures: 'Majeures',
                  lv1: 'LV1',
                  lv2: 'LV2',
                  parent1_civilite: 'Civilité Parent 1',
                  parent1_prenom: 'Prénom Parent 1',
                  parent1_nom: 'Nom Parent 1',
                  parent1_email: 'Email Parent 1',
                  parent1_telephone: 'Tél. Parent 1',
                  parent1_ville: 'Ville Parent 1',
                  parent1_code_postal: 'CP Parent 1',
                  parent2_civilite: 'Civilité Parent 2',
                  parent2_prenom: 'Prénom Parent 2',
                  parent2_nom: 'Nom Parent 2',
                  parent2_email: 'Email Parent 2',
                  parent2_telephone: 'Tél. Parent 2',
                  parent2_ville: 'Ville Parent 2',
                  parent2_code_postal: 'CP Parent 2',
                };
                const label = allLabels[dbField] || dbField;

                return (
                  <div key={dbField} className="flex items-center gap-3">
                    <div className="w-36 flex items-center gap-2">
                      <span className="text-sm font-medium">{label}</span>
                      {isRequired && <Badge variant="destructive" className="text-xs">Requis</Badge>}
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    <Select 
                      value={mappings[dbField] || 'none'} 
                      onValueChange={(val) => setMappings(prev => ({ ...prev, [dbField]: val === 'none' ? '' : val }))}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Sélectionner une colonne" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border border-border z-50">
                        <SelectItem value="none">-- Ignorer --</SelectItem>
                        {headers.map(h => (
                          <SelectItem key={h} value={h}>{h}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {mappings[dbField] && (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('upload')}>
                Retour
              </Button>
              <Button onClick={() => setStep('preview')} disabled={!mappings.email}>
                Aperçu
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Preview */}
      {step === 'preview' && (
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              {importType && (
                <Badge variant="secondary" className="text-sm">
                  {importTypes.find(t => t.value === importType)?.label}
                </Badge>
              )}
            </div>
            <CardTitle>Aperçu de l'import</CardTitle>
            <CardDescription>
              Vérifiez les données avant d'importer ({parsedData.length} lignes)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto mb-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Prénom</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Téléphone</TableHead>
                    {importType === 'candidatures' && <TableHead>Formation</TableHead>}
                    {importType === 'recrutement' && <TableHead>Poste</TableHead>}
                    {importType === 'nous_rencontrer' && <TableHead>Date JPO / Besoin</TableHead>}
                    {importType === 'brochures' && <TableHead>Formation</TableHead>}
                    {importType === 'contacts' && <TableHead>Ville</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.slice(0, 10).map((row, i) => (
                    <TableRow key={i}>
                      <TableCell>{row[mappings.email] || '-'}</TableCell>
                      <TableCell>{row[mappings.first_name] || '-'}</TableCell>
                      <TableCell>{row[mappings.last_name] || '-'}</TableCell>
                      <TableCell>{row[mappings.phone] || '-'}</TableCell>
                      {importType === 'candidatures' && <TableCell>{row[mappings.program] || '-'}</TableCell>}
                      {importType === 'recrutement' && <TableCell>{row[mappings.position_type] || '-'}</TableCell>}
                      {importType === 'nous_rencontrer' && <TableCell className="max-w-[200px] truncate">{row[mappings.needs_expressed] || row[mappings.event_type] || '-'}</TableCell>}
                      {importType === 'brochures' && <TableCell>{row[mappings.program] || '-'}</TableCell>}
                      {importType === 'contacts' && <TableCell>{row[mappings.ville] || '-'}</TableCell>}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {parsedData.length > 10 && (
              <p className="text-sm text-muted-foreground mb-6">
                ... et {parsedData.length - 10} autres lignes
              </p>
            )}

            <Alert className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Attention</AlertTitle>
              <AlertDescription>
                Les contacts existants (même email) seront mis à jour. 
                {importType !== 'contacts' && ` Une entrée ${importTypes.find(t => t.value === importType)?.label.toLowerCase()} sera créée pour chaque ligne.`}
              </AlertDescription>
            </Alert>

            {importType === 'nous_rencontrer' && (
              <div className="flex items-center space-x-3 mb-6 p-4 bg-destructive/10 rounded-lg border border-destructive/20">
                <Checkbox 
                  id="deleteExisting" 
                  checked={deleteExisting}
                  onCheckedChange={(checked) => setDeleteExisting(checked === true)}
                />
                <div className="flex-1">
                  <label htmlFor="deleteExisting" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-destructive" />
                    Supprimer toutes les anciennes inscriptions JPO avant l'import
                  </label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cela supprimera toutes les interactions "Nous rencontrer" de l'année scolaire en cours
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('mapping')}>
                Retour au mapping
              </Button>
              <Button onClick={doImport} disabled={isImporting}>
                {isImporting ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                    Import en cours...
                  </>
                ) : (
                  <>
                    Importer {parsedData.length} entrées
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Result */}
      {step === 'result' && importResult && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Import terminé</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-green-500/20 rounded-lg text-center">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold">{importResult.created}</p>
                <p className="text-sm text-muted-foreground">Contacts créés</p>
              </div>
              <div className="p-4 bg-blue-500/20 rounded-lg text-center">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <p className="text-2xl font-bold">{importResult.updated}</p>
                <p className="text-sm text-muted-foreground">Contacts mis à jour</p>
              </div>
              <div className="p-4 bg-red-500/20 rounded-lg text-center">
                <XCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
                <p className="text-2xl font-bold">{importResult.errors.length}</p>
                <p className="text-sm text-muted-foreground">Erreurs</p>
              </div>
            </div>

            {importResult.errors.length > 0 && (
              <Alert variant="destructive" className="mb-6">
                <XCircle className="h-4 w-4" />
                <AlertTitle>Erreurs lors de l'import</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc pl-4 mt-2">
                    {importResult.errors.slice(0, 5).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                    {importResult.errors.length > 5 && (
                      <li>... et {importResult.errors.length - 5} autres erreurs</li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={resetImport}>
                Nouvel import
              </Button>
              <Button onClick={() => window.location.href = '/admin/contacts'}>
                Voir les contacts
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </AdminLayout>
  );
};

export default AdminImport;
