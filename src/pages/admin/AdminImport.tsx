import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Upload, FileSpreadsheet, CheckCircle2, XCircle, AlertTriangle, ArrowRight, Download } from 'lucide-react';
import { toast } from 'sonner';

interface ParsedRow {
  [key: string]: string;
}

interface ImportResult {
  created: number;
  updated: number;
  errors: string[];
}

const columnMappings: Record<string, string[]> = {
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
};

const AdminImport = () => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'upload' | 'mapping' | 'preview' | 'result'>('upload');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [dragActive, setDragActive] = useState(false);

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

    const headers = parseRow(lines[0]).map(h => h.toLowerCase().replace(/"/g, ''));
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
        if (mappings.source) contactData.source = row[mappings.source]?.trim();
        if (mappings.notes) contactData.notes = row[mappings.notes]?.trim();
        if (mappings.date_naissance) {
          const dateStr = row[mappings.date_naissance]?.trim();
          if (dateStr) {
            // Try to parse date (DD/MM/YYYY or YYYY-MM-DD)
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

        if (existing) {
          // Update existing contact
          const { error } = await supabase
            .from('contacts')
            .update(contactData as any)
            .eq('id', existing.id);

          if (error) throw error;
          result.updated++;
        } else {
          // Create new contact
          contactData.status = 'new';
          const { error } = await supabase
            .from('contacts')
            .insert(contactData as any);

          if (error) throw error;
          result.created++;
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
    setFile(null);
    setParsedData([]);
    setHeaders([]);
    setMappings({});
    setStep('upload');
    setImportResult(null);
  };

  const downloadTemplate = () => {
    const templateHeaders = ['civilite', 'prenom', 'nom', 'email', 'telephone', 'ville', 'code_postal', 'lycee', 'classe', 'source', 'notes'];
    const templateRow = ['M', 'Jean', 'Dupont', 'jean.dupont@email.com', '0600000000', 'Paris', '75001', 'Lycée Henri IV', 'Terminale', 'website', ''];
    
    const csvContent = [templateHeaders.join(';'), templateRow.join(';')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'template-import-contacts.csv';
    link.click();
  };

  return (
    <AdminLayout title="Import CSV" description="Importez des contacts depuis un fichier CSV">
      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-4 mb-8">
        {['upload', 'mapping', 'preview', 'result'].map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === s 
                ? 'bg-primary text-primary-foreground' 
                : ['upload', 'mapping', 'preview', 'result'].indexOf(step) > i 
                  ? 'bg-green-500 text-white'
                  : 'bg-muted text-muted-foreground'
            }`}>
              {['upload', 'mapping', 'preview', 'result'].indexOf(step) > i ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                i + 1
              )}
            </div>
            {i < 3 && <ArrowRight className="w-4 h-4 mx-2 text-muted-foreground" />}
          </div>
        ))}
      </div>

      {/* Step 1: Upload */}
      {step === 'upload' && (
        <Card className="bg-card border-border">
          <CardHeader>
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
                <span className="text-sm">Télécharger un modèle CSV</span>
              </div>
              <Button variant="outline" size="sm" onClick={downloadTemplate}>
                <Download className="w-4 h-4 mr-2" />
                Télécharger
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Mapping */}
      {step === 'mapping' && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Mapper les colonnes</CardTitle>
            <CardDescription>
              Associez les colonnes de votre fichier aux champs de la base de données
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {Object.entries(columnMappings).map(([dbField, _]) => {
                const isRequired = dbField === 'email';
                const label = {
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
                }[dbField];

                return (
                  <div key={dbField} className="flex items-center gap-3">
                    <div className="w-32 flex items-center gap-2">
                      <span className="text-sm font-medium">{label}</span>
                      {isRequired && <Badge variant="destructive" className="text-xs">Requis</Badge>}
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    <Select 
                      value={mappings[dbField] || ''} 
                      onValueChange={(val) => setMappings(prev => ({ ...prev, [dbField]: val }))}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Sélectionner une colonne" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">-- Ignorer --</SelectItem>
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
              <Button variant="outline" onClick={resetImport}>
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
                    <TableHead>Ville</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.slice(0, 10).map((row, i) => (
                    <TableRow key={i}>
                      <TableCell>{row[mappings.email] || '-'}</TableCell>
                      <TableCell>{row[mappings.first_name] || '-'}</TableCell>
                      <TableCell>{row[mappings.last_name] || '-'}</TableCell>
                      <TableCell>{row[mappings.phone] || '-'}</TableCell>
                      <TableCell>{row[mappings.ville] || '-'}</TableCell>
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
                Les contacts existants (même email) seront mis à jour avec les nouvelles données.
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
                    Importer {parsedData.length} contacts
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
