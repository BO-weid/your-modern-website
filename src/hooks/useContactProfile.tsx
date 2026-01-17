import { createContext, useContext, useState, ReactNode, useCallback } from 'react';

export interface ContactForProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  status?: string;
  profil?: string | null;
  classe?: string | null;
  lycee_origine?: string | null;
  ville?: string | null;
  code_postal?: string | null;
  date_naissance?: string | null;
  specialites?: string[] | null;
  lv1?: string | null;
  lv2?: string | null;
  programs_interested?: string[] | null;
  notes?: string | null;
  tags?: string[] | null;
  source?: string | null;
  created_at?: string;
  updated_at?: string;
  first_interaction_at?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  fbclid?: string | null;
  meta_campaign_id?: string | null;
  civilite?: string | null;
  company?: string | null;
  discipline_artistique?: string | null;
}

interface ContactProfileContextType {
  selectedContact: ContactForProfile | null;
  isOpen: boolean;
  openContactProfile: (contact: ContactForProfile) => void;
  closeContactProfile: () => void;
}

const ContactProfileContext = createContext<ContactProfileContextType | undefined>(undefined);

export const ContactProfileProvider = ({ children }: { children: ReactNode }) => {
  const [selectedContact, setSelectedContact] = useState<ContactForProfile | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openContactProfile = useCallback((contact: ContactForProfile) => {
    setSelectedContact(contact);
    setIsOpen(true);
  }, []);

  const closeContactProfile = useCallback(() => {
    setIsOpen(false);
    // Delay clearing contact to allow closing animation
    setTimeout(() => setSelectedContact(null), 300);
  }, []);

  return (
    <ContactProfileContext.Provider value={{ selectedContact, isOpen, openContactProfile, closeContactProfile }}>
      {children}
    </ContactProfileContext.Provider>
  );
};

export const useContactProfile = () => {
  const context = useContext(ContactProfileContext);
  if (context === undefined) {
    throw new Error('useContactProfile must be used within a ContactProfileProvider');
  }
  return context;
};
