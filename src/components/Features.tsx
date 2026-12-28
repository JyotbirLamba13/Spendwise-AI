import React, { useState } from 'react';
import { Target, RotateCcw, Repeat, Zap, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const features = [
  {
    icon: Target,
    title: "Automatic Categorization",
    description: "SaaS, payroll, marketing, and operations, sorted into clear categories.",
    details: "An AI model reads your transaction descriptions and groups them into spending categories, without needing manual rules. Category totals are then calculated from the listed transactions, not taken from the AI."
  },
  {
    icon: RotateCcw,
    title: "Refund Matching",
    description: "Refunds come off your spending instead of counting as income.",
    details: "When a refund matches a purchase in the same statement, ClearSpend shows the two together. Refunds for older purchases get their own line."
  },
  {
    icon: Repeat,
    title: "Duplicate Alerts",
    description: "Flag repeated charges that may be billing mistakes.",
    details: "ClearSpend looks for the same amount, 100 or more, charged more than once within 7 days. Check each one before you dispute it."
  },
  {
    icon: Zap,
    title: "AI Recommendations",
    description: "Suggestions based on the transactions in your statement.",
    details: "Each suggestion links to the transactions behind it. Savings are capped using those transactions, and essentials such as rent are never counted as savings."
  }
];

export default function Features() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFeature = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
      {features.map((f, i) => {
        const isOpen = openIndex === i;
        return (
          <div 
            key={i} 
            onClick={() => toggleFeature(i)}
            className="group p-6 rounded-2xl border border-transparent hover:border-emerald-50 hover:bg-white hover:shadow-xl hover:shadow-emerald-900/5 transition-all duration-300 cursor-pointer flex flex-col h-full"
          >
            <div className="w-12 h-12 bg-brand-light rounded-xl flex items-center justify-center mb-6 text-brand">
              <f.icon size={24} />
            </div>
            <h3 className="text-xl font-bold mb-3 tracking-tight flex items-center justify-between">
              {f.title}
              <ChevronDown size={18} className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-brand' : ''}`} />
            </h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-2">{f.description}</p>
            
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 mt-4 border-t border-slate-100">
                     <p className="text-sm text-slate-600 leading-relaxed font-medium">
                       {f.details}
                     </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
