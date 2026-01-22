import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Quote, GraduationCap } from 'lucide-react';
import { useProfessorById, ProfessorWithTestimonials } from '@/hooks/useProfessors';

interface ProfessorModalProps {
  professorId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ProfessorModal = ({ professorId, open, onOpenChange }: ProfessorModalProps) => {
  const { data: professor, isLoading } = useProfessorById(professorId || '');

  if (!professorId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : professor ? (
          <>
            <DialogHeader>
              <div className="flex items-start gap-4">
                <Avatar className="w-20 h-20 border-2 border-primary/20">
                  <AvatarImage src={professor.photo_url || ''} alt={professor.name} />
                  <AvatarFallback className="text-xl bg-primary/10 text-primary">
                    {professor.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <DialogTitle className="text-2xl font-serif">{professor.name}</DialogTitle>
                  {professor.title && (
                    <p className="text-primary font-medium mt-1">{professor.title}</p>
                  )}
                  {professor.subject && (
                    <Badge variant="secondary" className="mt-2">
                      {professor.subject}
                    </Badge>
                  )}
                </div>
              </div>
            </DialogHeader>

            {/* Bio */}
            {professor.bio && (
              <div className="mt-4">
                <div 
                  className="text-foreground/80 leading-relaxed prose prose-sm max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ __html: professor.bio }}
                />
              </div>
            )}

            {/* Qualifications */}
            {professor.qualifications && (
              <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold text-sm text-foreground/70 mb-2 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  Parcours & Qualifications
                </h4>
                <p className="text-sm text-foreground/70">{professor.qualifications}</p>
              </div>
            )}

            {/* Testimonials */}
            {professor.testimonials && professor.testimonials.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Quote className="w-5 h-5 text-primary" />
                  Ce que disent les élèves
                </h4>
                <div className="space-y-4">
                  {professor.testimonials.map((testimonial) => (
                    <div
                      key={testimonial.id}
                      className="p-4 bg-card/50 rounded-lg border border-border/50"
                    >
                      <p className="text-foreground/80 italic mb-3">"{testimonial.quote}"</p>
                      <div className="flex items-center gap-3">
                        {testimonial.student_photo_url ? (
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={testimonial.student_photo_url} />
                            <AvatarFallback>
                              {testimonial.student_name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              {testimonial.student_name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-sm">{testimonial.student_name}</p>
                          {testimonial.school_integrated && (
                            <p className="text-xs text-primary">{testimonial.school_integrated}</p>
                          )}
                          {testimonial.student_role && (
                            <p className="text-xs text-foreground/50">{testimonial.student_role}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 text-foreground/50">
            Professeur non trouvé
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
