import { motion } from 'framer-motion';

export const MPSIScheduleGrid = () => {
  return (
    <div className="max-w-6xl mx-auto overflow-x-auto">
      <div className="min-w-[800px]">
        {/* Headers des jours */}
        <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-2 mb-4">
          <div></div>
          {['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI'].map(jour => (
            <motion.div key={jour} initial={{ opacity: 0, y: -10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="bg-primary text-primary-foreground font-bold text-center py-3 px-4 rounded-full text-sm">
              {jour}
            </motion.div>
          ))}
        </div>

        {/* Grille des cours */}
        <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-2">
          {/* 8:00 - Matin 1 */}
          <div className="text-white/70 text-sm font-medium py-2">8:00</div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 row-span-2 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
            <span className="font-semibold text-primary text-sm">DEVOIR SUR TABLE</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.05 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Mathématiques</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Mathématiques</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.15 }}
            className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-2 flex items-center justify-center text-center border border-emerald-200/50 shadow-sm">
            <span className="font-medium text-primary text-xs">Chimie TP</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Mathématiques</span>
          </motion.div>

          {/* Matin 2 */}
          <div></div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.25 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Mathématiques</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Mathématiques</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.35 }}
            className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-2 flex items-center justify-center text-center border border-emerald-200/50 shadow-sm">
            <span className="font-medium text-primary text-xs">Physique TP</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Mathématiques</span>
          </motion.div>

          {/* 12:15 */}
          <div className="text-white/70 text-sm font-medium py-2">12:15</div>
          <div className="col-span-5"></div>

          {/* 14:00 - Après-midi 1 */}
          <div className="text-white/70 text-sm font-medium py-2">14:00</div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.45 }}
            className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-3 flex items-center justify-center text-center border border-rose-200/50 shadow-sm">
            <span className="font-medium text-primary text-xs">Français-Philosophie</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-xl p-3 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Informatique</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.55 }}
            className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 flex items-center justify-center text-center border border-emerald-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Physique</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-xl p-2 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
            <span className="font-medium text-primary text-xs">Informatique</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.65 }}
            className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-xl p-3 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
            <span className="font-medium text-primary text-xs">Sciences Industrielles</span>
          </motion.div>

          {/* Après-midi 2 */}
          <div></div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.7 }}
            className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-3 flex items-center justify-center text-center border border-violet-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Anglais</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.75 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Khôlles</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.8 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Khôlles</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.85 }}
            className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-2 flex items-center justify-center text-center border border-emerald-200/50 shadow-sm">
            <span className="font-medium text-primary text-xs">Physique</span>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.9 }}
            className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl p-3 flex items-center justify-center text-center border border-violet-200/50 shadow-sm">
            <span className="font-medium text-primary text-sm">Anglais</span>
          </motion.div>

          {/* 18:00 */}
          <div className="text-white/70 text-sm font-medium py-2">18:00</div>
          <div></div>
          <div></div>
          <div></div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.95 }}
            className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-2 flex flex-col items-center justify-center text-center border border-emerald-200/50 shadow-sm">
            <span className="font-medium text-primary text-[10px]">Chimie</span>
          </motion.div>
          <div></div>

          {/* RDV pédagogiques */}
          <div></div>
          <div></div>
          <div></div>
          <div></div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 1 }}
            className="bg-gold/20 backdrop-blur-sm rounded-xl p-2 flex items-center justify-center text-center border border-gold/30">
            <span className="font-medium text-primary text-[10px]">Rdv pédagogiques individuels</span>
          </motion.div>
          <div></div>
        </div>
      </div>
    </div>
  );
};
