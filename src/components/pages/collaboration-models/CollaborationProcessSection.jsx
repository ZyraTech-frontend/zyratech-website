import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/collaboration';

const CollaborationProcessSection = ({ preview }) => {
  const t = useSection(WORDS, 'process', preview);
  const shouldReduceMotion = useReducedMotion();

  if (t.hidden) return null;

  return (
    <section className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h3
          className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-10"
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.6 }}
        >
          {t.title}
        </motion.h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.items.map((s, idx) => (
            <motion.div
              key={idx}
              className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm"
              initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : idx * 0.08 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-[#004fa2] text-white flex items-center justify-center font-bold flex-shrink-0">
                  {idx + 1}
                </div>
                <h4 className="text-lg font-semibold text-gray-900">{s.title}</h4>
              </div>
              <p className="text-gray-600">{s.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CollaborationProcessSection;
