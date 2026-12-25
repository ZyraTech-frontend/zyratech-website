import React from 'react';
import { motion } from 'framer-motion';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { ArrowRight } from 'lucide-react';
import PageLink from '../../common/PageLink';

const WhyGhana = ({ data }) => {
  const titleAnimation = useScrollAnimation({ type: 'slideUp', delay: 0 });
  const contentAnimation = useScrollAnimation({ type: 'slideUp', delay: 0.1 });

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          ref={titleAnimation.ref}
          initial={titleAnimation.initial}
          animate={titleAnimation.animate}
          variants={titleAnimation.variants}
          transition={titleAnimation.transition}
          className="mb-8"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-6">{data.title}</h2>
          <p className="text-gray-700 mb-4">{data.text}</p>
          <PageLink to={data.linkPath} className="inline-flex items-center text-[#004fa2] hover:text-[#004fa2] font-semibold transition-colors">
            {data.linkText}
            <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
          </PageLink>
        </motion.div>

        {data.text2 && (
          <motion.div
            ref={contentAnimation.ref}
            initial={contentAnimation.initial}
            animate={contentAnimation.animate}
            variants={contentAnimation.variants}
            transition={contentAnimation.transition}
            className="mb-12"
          >
            <p className="text-lg text-gray-700 leading-relaxed">
              {data.text2}
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default WhyGhana;
