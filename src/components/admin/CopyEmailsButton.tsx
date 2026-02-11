import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface CopyEmailsButtonProps {
  emails: string[];
  label?: string;
}

const CopyEmailsButton = ({ emails, label }: CopyEmailsButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const uniqueEmails = [...new Set(emails.filter(Boolean))];
    if (uniqueEmails.length === 0) {
      toast.error('Aucun email à copier');
      return;
    }
    await navigator.clipboard.writeText(uniqueEmails.join(', '));
    setCopied(true);
    toast.success(`${uniqueEmails.length} email(s) copiés`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="gap-2"
    >
      {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
      {label || `Copier les emails (${emails.filter(Boolean).length})`}
    </Button>
  );
};

export default CopyEmailsButton;
