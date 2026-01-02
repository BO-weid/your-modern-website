import { motion } from 'framer-motion';
import { GraduationCap, TrendingUp, Trophy, Star } from 'lucide-react';
import type { StudentResult } from '@/hooks/useStudentResults';

interface StudentResultCardProps {
  student: StudentResult;
  index?: number;
  variant?: 'carre' | 'khube';
}

export const StudentResultCard = ({ student, index = 0, variant }: StudentResultCardProps) => {
  const type = variant || student.student_type;
  const isCarree = type === 'carre';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className={`glass-card rounded-3xl p-6 hover-lift ${isCarree ? 'border-primary/20' : ''}`}
    >
      {/* Header with photo and name */}
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0 ${
          isCarree 
            ? 'bg-gradient-to-br from-primary/30 to-gold/40 ring-2 ring-primary/30' 
            : 'bg-gradient-to-br from-primary/20 to-gold/20'
        }`}>
          {student.photo_url ? (
            <img 
              src={student.photo_url} 
              alt={student.student_name} 
              className="w-full h-full object-cover"
            />
          ) : (
            isCarree 
              ? <Trophy className="w-7 h-7 text-primary" />
              : <GraduationCap className="w-7 h-7 text-primary" />
          )}
        </div>
        <div>
          <h3 className="text-lg font-serif font-semibold text-foreground">
            {student.student_name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-primary font-medium text-sm">{student.school_integrated}</span>
            <span className="text-muted-foreground text-sm">• {student.year}</span>
          </div>
          {isCarree ? (
            <span className="inline-flex items-center gap-1 text-xs text-primary font-semibold mt-1">
              <Star className="w-3 h-3 fill-primary" /> Carré
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground font-medium mt-1">
              <TrendingUp className="w-3 h-3" /> Khûbe • Progressions
            </span>
          )}
        </div>
      </div>

      {/* Before/After for khûbes */}
      {!isCarree && student.before_description && (
        <div className="bg-secondary/50 rounded-xl p-3 mb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Avant</span>
          </div>
          <p className="text-sm text-foreground/70">{student.before_description}</p>
          
          <div className="flex items-center gap-2 mt-2 mb-1">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-primary font-semibold">Après WeiD</span>
          </div>
          <p className="text-sm text-foreground font-semibold">{student.school_integrated}</p>
          {student.detail && (
            <p className="text-xs text-muted-foreground mt-1">{student.detail}</p>
          )}
        </div>
      )}

      {/* Grades/Progressions */}
      {student.grades.length > 0 && (
        <div className="space-y-2">
          {student.grades.slice(0, 6).map((grade) => (
            <div 
              key={grade.id} 
              className={`flex items-center justify-between text-sm p-2 rounded-lg ${
                isCarree ? 'bg-primary/5' : 'bg-secondary/50'
              }`}
            >
              <span className="text-foreground/70 text-xs">{grade.subject}</span>
              <span className={`font-bold ${isCarree ? 'text-primary' : 'text-primary'}`}>
                {grade.is_progression ? `${grade.value} pts` : `${grade.value}/20`}
              </span>
            </div>
          ))}
          {student.grades.length > 6 && (
            <p className="text-xs text-muted-foreground text-center mt-2">
              + {student.grades.length - 6} autres notes
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
};
