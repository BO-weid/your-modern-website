import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Link2, 
  Download, 
  FileText, 
  Globe, 
  Loader2, 
  Check, 
  AlertCircle,
  ChevronRight,
  ExternalLink,
  Save,
  Edit,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { useBlogImport, ImportedArticle } from '@/hooks/useBlogImport';
import { cn } from '@/lib/utils';

const FORMATION_TAG_OPTIONS = [
  { value: 'ecg', label: 'Prépa ECG' },
  { value: 'mpsi', label: 'Prépa MPSI' },
  { value: 'school-talents', label: 'School Talents' },
];

const AdminBlogImport = () => {
  const {
    isLoading,
    progress,
    importedArticles,
    blogUrls,
    mapBlogUrls,
    importSingleArticle,
    importMultipleArticles,
    saveArticleToDb,
    saveMultipleArticles,
    setImportedArticles,
    reset
  } = useBlogImport();

  const [singleUrl, setSingleUrl] = useState('');
  const [bulkSiteUrl, setBulkSiteUrl] = useState('https://weid.education');
  const [multipleUrls, setMultipleUrls] = useState('');
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [editingArticle, setEditingArticle] = useState<ImportedArticle | null>(null);

  // Handle single URL import
  const handleSingleImport = async () => {
    if (!singleUrl.trim()) return;
    await importSingleArticle(singleUrl.trim());
  };

  // Handle site scan
  const handleSiteScan = async () => {
    if (!bulkSiteUrl.trim()) return;
    await mapBlogUrls(bulkSiteUrl.trim());
  };

  // Handle bulk URL selection
  const toggleUrlSelection = (url: string) => {
    setSelectedUrls(prev => 
      prev.includes(url) 
        ? prev.filter(u => u !== url)
        : [...prev, url]
    );
  };

  const selectAllUrls = () => {
    setSelectedUrls(blogUrls);
  };

  const deselectAllUrls = () => {
    setSelectedUrls([]);
  };

  // Handle bulk import
  const handleBulkImport = async () => {
    if (selectedUrls.length === 0) return;
    await importMultipleArticles(selectedUrls);
  };

  // Handle multiple URLs import
  const handleMultipleUrlsImport = async () => {
    const urls = multipleUrls
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.startsWith('http'));
    
    if (urls.length === 0) return;
    await importMultipleArticles(urls);
  };

  // Handle article edit
  const updateArticle = (updatedArticle: ImportedArticle) => {
    setImportedArticles(prev => 
      prev.map(a => a.sourceUrl === updatedArticle.sourceUrl ? updatedArticle : a)
    );
    setEditingArticle(null);
  };

  // Toggle formation tag
  const toggleFormationTag = (article: ImportedArticle, tag: string) => {
    const newTags = article.formation_tags.includes(tag)
      ? article.formation_tags.filter(t => t !== tag)
      : [...article.formation_tags, tag];
    
    const updated = { ...article, formation_tags: newTags };
    updateArticle(updated);
  };

  // Handle save single article
  const handleSaveArticle = async (article: ImportedArticle) => {
    await saveArticleToDb(article);
  };

  // Handle save all articles
  const handleSaveAll = async () => {
    const count = await saveMultipleArticles(importedArticles);
    if (count > 0) {
      reset();
    }
  };

  // Remove article from list
  const removeArticle = (sourceUrl: string) => {
    setImportedArticles(prev => prev.filter(a => a.sourceUrl !== sourceUrl));
  };

  return (
    <AdminLayout 
      title="Importer des articles" 
      description="Importez automatiquement des articles depuis votre blog existant"
    >
      <div className="space-y-6">
        <Tabs defaultValue="single" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-[hsl(220,20%,15%)]">
            <TabsTrigger value="single" className="data-[state=active]:bg-primary">
              <Link2 className="h-4 w-4 mr-2" />
              URL unique
            </TabsTrigger>
            <TabsTrigger value="bulk" className="data-[state=active]:bg-primary">
              <Globe className="h-4 w-4 mr-2" />
              Scanner le blog
            </TabsTrigger>
            <TabsTrigger value="multiple" className="data-[state=active]:bg-primary">
              <FileText className="h-4 w-4 mr-2" />
              Liste d'URLs
            </TabsTrigger>
          </TabsList>

          {/* Single URL Import */}
          <TabsContent value="single" className="mt-6">
            <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg">Importer un article</CardTitle>
                <CardDescription>
                  Collez l'URL d'un article de blog pour l'importer automatiquement
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="url"
                    value={singleUrl}
                    onChange={(e) => setSingleUrl(e.target.value)}
                    placeholder="https://weid.education/blog/mon-article"
                    className="flex-1 bg-[hsl(220,20%,10%)] border-[hsl(220,20%,25%)]"
                  />
                  <Button 
                    onClick={handleSingleImport}
                    disabled={isLoading || !singleUrl.trim()}
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Importer
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bulk Site Scan */}
          <TabsContent value="bulk" className="mt-6">
            <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg">Scanner le blog</CardTitle>
                <CardDescription>
                  Découvrez tous les articles de votre blog existant et sélectionnez ceux à importer
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="url"
                    value={bulkSiteUrl}
                    onChange={(e) => setBulkSiteUrl(e.target.value)}
                    placeholder="https://weid.education"
                    className="flex-1 bg-[hsl(220,20%,10%)] border-[hsl(220,20%,25%)]"
                  />
                  <Button 
                    onClick={handleSiteScan}
                    disabled={isLoading || !bulkSiteUrl.trim()}
                  >
                    {isLoading && progress.status === 'scraping' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Globe className="h-4 w-4 mr-2" />
                        Scanner
                      </>
                    )}
                  </Button>
                </div>

                {/* Found URLs */}
                {blogUrls.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        {blogUrls.length} articles trouvés • {selectedUrls.length} sélectionnés
                      </p>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={selectAllUrls}>
                          Tout sélectionner
                        </Button>
                        <Button variant="ghost" size="sm" onClick={deselectAllUrls}>
                          Désélectionner
                        </Button>
                      </div>
                    </div>
                    
                    <ScrollArea className="h-64 rounded-md border border-[hsl(220,20%,20%)]">
                      <div className="p-4 space-y-2">
                        {blogUrls.map((url) => (
                          <div 
                            key={url}
                            className="flex items-center gap-3 p-2 rounded hover:bg-[hsl(220,20%,15%)] transition-colors"
                          >
                            <Checkbox
                              checked={selectedUrls.includes(url)}
                              onCheckedChange={() => toggleUrlSelection(url)}
                            />
                            <span className="text-sm flex-1 truncate">{url}</span>
                            <a 
                              href={url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-muted-foreground hover:text-primary"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    
                    <Button 
                      onClick={handleBulkImport}
                      disabled={isLoading || selectedUrls.length === 0}
                      className="w-full"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Import en cours...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          Importer {selectedUrls.length} articles
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Multiple URLs */}
          <TabsContent value="multiple" className="mt-6">
            <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg">Importer plusieurs articles</CardTitle>
                <CardDescription>
                  Collez une liste d'URLs (une par ligne) pour les importer en masse
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={multipleUrls}
                  onChange={(e) => setMultipleUrls(e.target.value)}
                  placeholder="https://weid.education/blog/article-1&#10;https://weid.education/blog/article-2&#10;https://weid.education/blog/article-3"
                  className="min-h-[200px] bg-[hsl(220,20%,10%)] border-[hsl(220,20%,25%)]"
                />
                <Button 
                  onClick={handleMultipleUrlsImport}
                  disabled={isLoading || !multipleUrls.trim()}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Import en cours...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Importer les articles
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Progress indicator */}
        {isLoading && progress.total > 0 && (
          <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {progress.status === 'scraping' && 'Extraction en cours...'}
                    {progress.status === 'processing' && 'Traitement...'}
                    {progress.status === 'saving' && 'Enregistrement...'}
                  </span>
                  <span>{progress.current} / {progress.total}</span>
                </div>
                <Progress value={(progress.current / progress.total) * 100} />
                {progress.currentUrl && (
                  <p className="text-xs text-muted-foreground truncate">
                    {progress.currentUrl}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error state */}
        {progress.status === 'error' && (
          <Card className="bg-destructive/10 border-destructive/30">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <p className="text-destructive">{progress.error}</p>
                <Button variant="outline" size="sm" onClick={reset} className="ml-auto">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Réessayer
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Imported articles preview */}
        {importedArticles.length > 0 && (
          <Card className="bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Articles importés</CardTitle>
                  <CardDescription>
                    {importedArticles.length} article(s) prêt(s) à être enregistrés
                  </CardDescription>
                </div>
                <Button onClick={handleSaveAll}>
                  <Save className="h-4 w-4 mr-2" />
                  Enregistrer tout
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {importedArticles.map((article) => (
                <div 
                  key={article.sourceUrl}
                  className="p-4 rounded-lg bg-[hsl(220,20%,10%)] border border-[hsl(220,20%,20%)] space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{article.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {article.excerpt}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setEditingArticle(article)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => removeArticle(article.sourceUrl)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => handleSaveArticle(article)}
                      >
                        <Save className="h-4 w-4 mr-1" />
                        Enregistrer
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Slug:</span>
                    <Badge variant="outline" className="text-xs">
                      {article.slug}
                    </Badge>
                    
                    {article.featured_image && (
                      <>
                        <span className="text-xs text-muted-foreground">Image:</span>
                        <Badge variant="outline" className="text-xs">
                          <Check className="h-3 w-3 mr-1" />
                          Oui
                        </Badge>
                      </>
                    )}
                    
                    <span className="text-xs text-muted-foreground ml-2">Formations:</span>
                    {FORMATION_TAG_OPTIONS.map((tag) => (
                      <Badge 
                        key={tag.value}
                        variant={article.formation_tags.includes(tag.value) ? 'default' : 'outline'}
                        className={cn(
                          "text-xs cursor-pointer transition-colors",
                          article.formation_tags.includes(tag.value) 
                            ? "bg-primary" 
                            : "hover:bg-primary/20"
                        )}
                        onClick={() => toggleFormationTag(article, tag.value)}
                      >
                        {tag.label}
                      </Badge>
                    ))}
                  </div>

                  <a 
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                  >
                    <ExternalLink className="h-3 w-3" />
                    {article.sourceUrl}
                  </a>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminBlogImport;
