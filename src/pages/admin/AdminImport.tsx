import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, AlertTriangle, ArrowRight, Download, Users, GraduationCap, Briefcase, Calendar, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

interface ParsedRow {
  [key: string]: string;
}

interface ImportResult {
  created: number;
  updated: number;
  errors: string[];
}

type ImportType = 'contacts' | 'candidatures' | 'recrutement' | 'portes_ouvertes' | 'assister_cours' | 'brochures';

const importTypes: { value: ImportType; label: string; description: string; icon: typeof Users }[] = [
  { value: 'contacts', label: 'Contacts', description: 'Liste de contacts généraux', icon: Users },
  { value: 'candidatures', label: 'Candidatures', description: 'Dossiers de candidature aux formations', icon: GraduationCap },
  { value: 'recrutement', label: 'Recrutement', description: 'Candidatures RH / emploi', icon: Briefcase },
  { value: 'portes_ouvertes', label: 'Journées Portes Ouvertes', description: 'Inscriptions JPO', icon: Calendar },
  { value: 'assister_cours', label: 'Assister à un cours', description: 'Demandes pour assister à un cours', icon: Calendar },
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
    source: ['source', 'origine', 'provenance'],
    notes: ['notes', 'commentaires', 'comments', 'remarques'],
  },
  candidatures: {
    first_name: ['prénom', 'prenom', 'firstname', 'first_name'],
    last_name: ['nom', 'lastname', 'last_name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel', 'mobile'],
    program: ['formation', 'programme', 'program', 'filière', 'filiere'],
    niveau: ['niveau', 'level', 'année', 'annee'],
    specialites: ['spécialités', 'specialites', 'specialties'],
    lycee_origine: ['lycée', 'lycee', 'établissement'],
    classe: ['classe', 'class', 'niveau actuel'],
    motivation: ['motivation', 'lettre', 'pourquoi'],
    status: ['statut', 'status', 'état'],
  },
  recrutement: {
    first_name: ['prénom', 'prenom', 'firstname'],
    last_name: ['nom', 'lastname', 'last_name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel'],
    position_type: ['poste', 'position', 'type de poste', 'emploi'],
    qualifications: ['qualifications', 'diplômes', 'diplomes', 'formation'],
    motivation: ['motivation', 'lettre', 'pourquoi'],
    status: ['statut', 'status'],
  },
  portes_ouvertes: {
    first_name: ['prénom', 'prenom', 'firstname'],
    last_name: ['nom', 'lastname', 'last_name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel'],
    event_date: ['date', 'date événement', 'date_event', 'créneau'],
    program: ['formation', 'programme', 'program', 'intérêt'],
    classe: ['classe', 'niveau'],
    comments: ['commentaires', 'comments', 'remarques'],
  },
  assister_cours: {
    first_name: ['prénom', 'prenom', 'firstname'],
    last_name: ['nom', 'lastname', 'last_name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel'],
    event_date: ['date', 'date souhaitée', 'créneau'],
    program: ['formation', 'programme', 'program', 'matière'],
    classe: ['classe', 'niveau'],
    lycee_origine: ['lycée', 'lycee', 'établissement'],
    comments: ['commentaires', 'comments', 'remarques'],
  },
  brochures: {
    first_name: ['prénom', 'prenom', 'firstname'],
    last_name: ['nom', 'lastname', 'last_name'],
    email: ['email', 'e-mail', 'mail'],
    phone: ['téléphone', 'telephone', 'phone', 'tel'],
    program: ['formation', 'programme', 'program', 'brochure'],
    classe: ['classe', 'niveau'],
    source: ['source', 'origine', 'provenance'],
  },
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

  const columnMappings = importType ? columnMappingsByType[importType] : columnMappingsByType.contacts;

  const parseCSV = (text: string): { headers: string[]; rows: ParsedRow[] } => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return { headers: [], rows: [] };

    // Detect delimiter (comma or semicolon)
    const firstLine = lines[0];
    const delimiter = firstLine.includes(';') ? ';' : ',';

    const parseRow = (line: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;

      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === delimiter && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    };

    const rawHeaders = parseRow(lines[0]);
    const seen = new Map<string, number>();
    const headers = rawHeaders.map((h, idx) => {
      const base = h.toLowerCase().replace(/"/g, '').trim() || `col_${idx + 1}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return count === 0 ? base : `${base}_${count + 1}`;
    });
    const rows: ParsedRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseRow(lines[i]);
      if (values.length === headers.length) {
        const row: ParsedRow = {};
        headers.forEach((header, index) => {
          row[header] = values[index]?.replace(/"/g, '') || '';
        });
        rows.push(row);
      }
    }

    return { headers, rows };
  };

  const autoDetectMappings = (csvHeaders: string[]): Record<string, string> => {
    const detectedMappings: Record<string, string> = {};
    
    for (const [dbField, possibleNames] of Object.entries(columnMappings)) {
      for (const csvHeader of csvHeaders) {
        const normalizedHeader = csvHeader.toLowerCase().trim();
        if (possibleNames.some(name => normalizedHeader.includes(name))) {
          detectedMappings[dbField] = csvHeader;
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

  const doImport = async () => {
    if (!mappings.email) {
      toast.error("Le champ email est obligatoire pour l'import");
      return;
    }

    setIsImporting(true);
    const result: ImportResult = { created: 0, updated: 0, errors: [] };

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
          contactData.status = 'nouveau';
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
          const candidatureData: Record<string, any> = {
            contact_id: contactId,
            program: row[mappings.program]?.trim() || 'Non spécifié',
            status: 'en_cours',
          };
          if (mappings.niveau) candidatureData.niveau = row[mappings.niveau]?.trim();
          if (mappings.motivation) candidatureData.motivation = row[mappings.motivation]?.trim();
          if (mappings.specialites) candidatureData.specialites = row[mappings.specialites]?.split(',').map((s: string) => s.trim());
          
          await supabase.from('candidatures').insert(candidatureData as any);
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
        } else if (importType === 'portes_ouvertes' || importType === 'assister_cours' || importType === 'brochures') {
          const interactionData: Record<string, any> = {
            contact_id: contactId,
            interaction_type: importType === 'portes_ouvertes' ? 'portes_ouvertes' : 
                              importType === 'assister_cours' ? 'assister_cours' : 'brochure',
          };
          if (mappings.program) interactionData.program = row[mappings.program]?.trim();
          if (mappings.event_date) interactionData.event_date = row[mappings.event_date]?.trim();
          if (mappings.comments) interactionData.comments = row[mappings.comments]?.trim();
          
          await supabase.from('interactions').insert(interactionData as any);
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
        headers: ['civilite', 'prenom', 'nom', 'email', 'telephone', 'ville', 'code_postal', 'lycee', 'classe', 'source', 'notes'],
        row: ['M', 'Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', 'Paris', '75001', 'Lycée Henri IV', 'Terminale', 'website', ''],
      },
      candidatures: {
        headers: ['prenom', 'nom', 'email', 'telephone', 'formation', 'niveau', 'specialites', 'lycee', 'classe', 'motivation'],
        row: ['Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', 'Prépa ECG', '1ère année', 'Maths, HGG', 'Lycée Henri IV', 'Terminale', 'Ma motivation...'],
      },
      recrutement: {
        headers: ['prenom', 'nom', 'email', 'telephone', 'poste', 'qualifications', 'motivation'],
        row: ['Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', 'Professeur', 'Agrégé de mathématiques', 'Ma motivation...'],
      },
      portes_ouvertes: {
        headers: ['prenom', 'nom', 'email', 'telephone', 'date', 'formation', 'classe', 'commentaires'],
        row: ['Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', '2025-01-15', 'Prépa ECG', 'Terminale', ''],
      },
      assister_cours: {
        headers: ['prenom', 'nom', 'email', 'telephone', 'date', 'formation', 'classe', 'lycee', 'commentaires'],
        row: ['Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', '2025-01-15', 'Prépa ECG', 'Terminale', 'Lycée Henri IV', ''],
      },
      brochures: {
        headers: ['prenom', 'nom', 'email', 'telephone', 'formation', 'classe', 'source'],
        row: ['Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', 'Prépa ECG', 'Terminale', 'website'],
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
                  comments: 'Commentaires',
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
                    {(importType === 'portes_ouvertes' || importType === 'assister_cours') && <TableHead>Date</TableHead>}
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
                      {(importType === 'portes_ouvertes' || importType === 'assister_cours') && <TableCell>{row[mappings.event_date] || '-'}</TableCell>}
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
