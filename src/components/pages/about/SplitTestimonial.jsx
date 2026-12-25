import React from 'react';
import { motion } from 'framer-motion';
import { ABOUT_PICTURES } from '../../../utils/aboutPage';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';

const SplitTestimonial = ({ data }) => {
  const anim = useScrollAnimation({ type: 'fadeIn', delay: 0 });
  const imageAnim = useScrollAnimation({ type: 'slideLeft', delay: 0.1 });
  const contentAnim = useScrollAnimation({ type: 'slideRight', delay: 0.15 });

  return (
    <section className="bg-white mb-8 md:mb-12">
      <div className="w-full">
        <motion.div
          ref={anim.ref}
          initial={anim.initial}
          animate={anim.animate}
          variants={anim.variants}
          transition={anim.transition}
          className="w-full overflow-hidden shadow-lg md:flex md:items-stretch"
        >
          {/* Image - on mobile show first */}
          <motion.div
            ref={imageAnim.ref}
            initial={imageAnim.initial}
            animate={imageAnim.animate}
            variants={imageAnim.variants}
            transition={imageAnim.transition}
            className="md:w-1/2 order-1 md:order-2 h-48 md:h-[360px] relative overflow-hidden"
          >
            <img decoding="async"
              src={data.imageUrl || ABOUT_PICTURES.story}
              alt={data.imageUrl ? data.name : ''}
              className="w-full h-full object-cover object-center"
              loading="lazy"
              style={{ objectPosition: 'center 30%' }}
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#004fa2]/10 to-transparent" />
          </motion.div>

          {/* Content */}
          <motion.div
            ref={contentAnim.ref}
            initial={contentAnim.initial}
            animate={contentAnim.animate}
            variants={contentAnim.variants}
            transition={contentAnim.transition}
            className="md:w-1/2 bg-[#004fa2] text-white px-6 sm:px-8 md:px-12 py-6 md:py-10 flex flex-col justify-center order-2 md:order-1"
          >
            <div className="max-w-xl mx-auto">
              <div className="text-[#004fa2] text-5xl leading-none font-extrabold mb-3">“</div>
              <h3 className="text-2xl md:text-3xl font-extrabold mb-3">{data.title}</h3>

              <p className="text-white/90 text-base leading-relaxed mb-5">
                {data.text}
              </p>

              <div className="flex items-center gap-3">
                <span className="text-[#004fa2] font-bold">—</span>
                <div>
                  <div className="font-semibold">{data.name}</div>
                  {data.role && <div className="text-sm text-white/80">{data.role}</div>}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default SplitTestimonial;
