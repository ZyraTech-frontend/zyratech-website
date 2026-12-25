import React from 'react';
import PageLink from '../../common/PageLink';
import { motion } from 'framer-motion';
import { CheckCircle, Users, Award, Target, BookOpen, Briefcase, Heart, ArrowRight } from 'lucide-react';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation.js';
import ParallaxDivider from '../../common/ParallaxDivider.jsx';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/training';

const ICONS = [CheckCircle, BookOpen, Award, Users, Heart, Target];

const reasonColumn = (reasons) => (
  <div className="space-y-6 sm:space-y-8">
    {reasons.map(({ icon: Icon, ...reason }, i) => (
      <div key={i} className="flex items-start gap-4">
        <div className="w-12 h-12 bg-[#004fa2] rounded-lg flex items-center justify-center flex-shrink-0">
          <Icon className="text-white" size={24} />
        </div>
        <div>
          <h4 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 sm:mb-3">{reason.title}</h4>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{reason.text}</p>
        </div>
      </div>
    ))}
  </div>
);

const TrainingAbout = ({ preview }) => {
  const t = useSection(WORDS, 'about', preview);
  const reasons = t.items.map((item, i) => ({ ...item, icon: ICONS[i % ICONS.length] }));
  const titleAnimation = useScrollAnimation({ type: 'slideUp', delay: 0 });
  const featuresAnimation = useScrollAnimation({ type: 'slideUp', delay: 0.1 });

  if (t.hidden) return null;

  return (
    <section id="training-about" className="py-20 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header - ZyraTech Style */}
        <motion.div
          ref={titleAnimation.ref}
          initial={titleAnimation.initial}
          animate={titleAnimation.animate}
          variants={titleAnimation.variants}
          transition={titleAnimation.transition}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
            {t.title}
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            {t.text}
          </p>
        </motion.div>

        <ParallaxDivider
          heightClassName="h-24 sm:h-32 md:h-40"
          imageUrl="/images/parallax6.webp"
          className="my-12 sm:my-16 w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]"
        />



        {/* Why Choose ZyraTech */}
        <div className="mb-16">
          <motion.div
            ref={featuresAnimation.ref}
            initial={featuresAnimation.initial}
            animate={featuresAnimation.animate}
            variants={featuresAnimation.variants}
            transition={featuresAnimation.transition}
          >
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6 sm:mb-12 md:mb-16">
              {t.whyTitle}
            </h3>

            {/* ===== MOBILE VERSION - Compact Card Grid (hidden on sm+) ===== */}
            <div className="sm:hidden">
              <div className="grid grid-cols-2 gap-3 mb-6">
                {reasons.map(({ icon: Icon, ...reason }, i) => (
                  <div key={i} className="bg-white rounded-xl p-3 border border-gray-200">
                    <div className="w-8 h-8 bg-[#004fa2] rounded-lg flex items-center justify-center mb-2">
                      <Icon className="text-white" size={16} />
                    </div>
                    <h4 className="text-xs font-bold text-gray-900 mb-1 leading-tight">{reason.title}</h4>
                    <p className="text-xs text-gray-600 leading-snug">{reason.short}</p>
                  </div>
                ))}
              </div>

              {/* Mobile Image */}
              <div className="relative">
                <img decoding="async"
                  src={t.imageUrl}
                  alt="ZyraTech Training"
                  loading="lazy"
                  className="w-full h-40 rounded-xl shadow-lg object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-xl"></div>
              </div>
            </div>

            {/* ===== TABLET/DESKTOP VERSION - Original Layout (hidden on mobile) ===== */}
            <div className="hidden sm:block">
              {/* First 3 Benefits */}
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mt-6 mb-12 lg:mb-16">
                {/* Left Column - Benefits 1-3 */}
                {reasonColumn(reasons.slice(0, 3))}

                {/* Right Column - Image */}
                <div className="order-first lg:order-last">
                  <div className="relative">
                    <img decoding="async"
                      src={t.imageUrl}
                      alt="ZyraTech Training Benefits"
                      loading="lazy"
                      className="w-full h-96 rounded-xl shadow-lg object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
                  </div>
                </div>
              </div>

              <ParallaxDivider
                heightClassName="h-24 sm:h-32 md:h-40"
                imageUrl="/images/parallax7.webp"
                className="my-12 sm:my-16 w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]"
              />

              {/* Second 3 Benefits */}
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mt-10">
                {/* Left Column - Benefits 4-6 */}
                {reasonColumn(reasons.slice(3))}

                {/* Right Column - Image */}
                <div className="order-first lg:order-last">
                  <div className="relative">
                    <img decoding="async"
                      src={t.image2Url}
                      alt="ZyraTech Backend Developer"
                      loading="lazy"
                      className="w-full h-[480px] rounded-xl shadow-lg object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <ParallaxDivider
          heightClassName="h-24 sm:h-32 md:h-40"
          imageUrl="/images/parallax8.webp"
          className="my-12 sm:my-16 w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]"
        />

        {/* Our Training Team - ZyraTech Style */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-12 sm:mb-16"
        >
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6 sm:mb-8">{t.teamTitle}</h3>
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            {/* Left Column - Content */}
            <div>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-4 sm:mb-6">
                {t.teamText}
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                {t.teamText2}
              </p>
            </div>

            {/* Right Column - Image */}
            <div className="order-first lg:order-last">
              <div className="relative">
                <img decoding="async"
                  src={t.teamImageUrl}
                  alt="ZyraTech Senior Trainer"
                  loading="lazy"
                  className="w-full h-[400px] md:h-[500px] rounded-xl shadow-lg object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl"></div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CTA Section - ZyraTech Style */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center"
        >
          <h3 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3 sm:mb-4">
            {t.nextTitle}
          </h3>
          <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-8 max-w-3xl mx-auto">
            {t.nextText}
          </p>
          <PageLink
            to={t.buttonPath}
            className="inline-flex items-center gap-2 bg-[#004fa2] hover:bg-[#2A2D7C] text-white px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            {t.buttonText}
            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
          </PageLink>
        </motion.div>
      </div>
    </section>
  );
};

export default TrainingAbout;

