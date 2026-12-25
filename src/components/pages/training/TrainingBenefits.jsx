import React from 'react';
import PageLink from '../../common/PageLink';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Target, Award, Clock, Shield } from 'lucide-react';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation.js';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/training';

const TrainingBenefits = ({ preview }) => {
  const t = useSection(WORDS, 'benefits', preview);
  const titleAnimation = useScrollAnimation({ type: 'slideUp', delay: 0 });

  const benefits = t.items;

  if (t.hidden) return null;

  return (
    <section id="training-benefits" className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div
          ref={titleAnimation.ref}
          initial={titleAnimation.initial}
          animate={titleAnimation.animate}
          variants={titleAnimation.variants}
          transition={titleAnimation.transition}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-6">
            {t.title}
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            {t.text}
          </p>
        </motion.div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => {
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group"
              >
                <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#004fa2]/20 transition-all duration-300 hover:-translate-y-1 h-full relative overflow-hidden group-hover:bg-slate-50/50">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#004fa2]/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-150 duration-500"></div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-[#004fa2] text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-[#004fa2]/20 shrink-0 group-hover:scale-110 transition-transform duration-300">
                        {index + 1}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#004fa2] transition-colors">{benefit.title}</h3>
                    </div>

                    <p className="text-gray-600 leading-relaxed text-base">{benefit.description}</p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>

      {/* Full-width Call to Action */}
      <motion.div
        className="w-full mt-16 sm:mt-24"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <div className="bg-[#004fa2] text-white p-16 sm:p-20 md:p-24 text-center">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold mb-6">
              {t.callTitle}
            </h3>
            <p className="text-white/90 mb-10 max-w-2xl mx-auto text-lg sm:text-xl leading-relaxed">
              {t.callText}
            </p>
            <PageLink
              to={t.buttonPath}
              className="inline-flex items-center justify-center gap-2 bg-white text-[#004fa2] hover:bg-gray-100 px-10 py-4 rounded-full font-bold text-lg shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {t.buttonText}
              <TrendingUp size={22} />
            </PageLink>
          </div>
        </div>
      </motion.div>

    </section>
  );
};

export default TrainingBenefits;
