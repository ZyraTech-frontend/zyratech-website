import React from 'react';
import PageLink from '../../common/PageLink';
import { motion, useReducedMotion } from 'framer-motion';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/impact';

const ImpactLivingSection = ({ preview }) => {
  const t = useSection(WORDS, 'living', preview);
  const shouldReduceMotion = useReducedMotion();

  if (t.hidden) return null;

  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-4xl"
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.6 }}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-6">{t.title}</h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            {t.text}
          </p>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.items.map((item, idx) => (
            <motion.div
              key={idx}
              className="group bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#004fa2]/25 cursor-pointer"
              initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : idx * 0.08 }}
            >
              <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
              <p className="mt-3 text-sm sm:text-base text-gray-600 leading-relaxed flex-1">
                {item.description}
              </p>
              <div className="mt-4">
                <PageLink
                  to={item.linkPath}
                  className="inline-flex items-center font-semibold text-[#004fa2] hover:text-[#003d7a]"
                >
                  {t.linkText}
                </PageLink>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ImpactLivingSection;
