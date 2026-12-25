import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import useSiteDetails from '../../../hooks/useSiteDetails';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/partnership';

const PartnershipFAQ = ({ preview }) => {
  const t = useSection(WORDS, 'faq', preview);
  const site = useSiteDetails();
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = t.items.map((item) => ({ ...item, answer: item.answer.replaceAll('{email}', site.email) }));

  if (t.hidden) return null;

  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <HelpCircle className="w-8 h-8 text-[#004fa2]" />
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900">
              {t.title}
            </h2>
          </div>
          <p className="text-gray-600">
            {t.text}
          </p>
        </motion.div>

        {/* FAQ Items */}
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              viewport={{ once: true }}
              className="group"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
              >
                <div className="px-6 py-6 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900 text-left group-hover:text-[#004fa2] transition-colors duration-200">
                    {faq.question}
                  </h3>
                  <div className="flex-shrink-0 ml-4">
                    {openIndex === index ? (
                      <ChevronUp className="w-5 h-5 text-[#004fa2] transition-transform duration-300" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-[#004fa2] transition-colors duration-200" />
                    )}
                  </div>
                </div>
              </button>

              {/* Answer Section with Animation */}
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={openIndex === index ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="bg-gradient-to-b from-gray-50 to-white border-t border-gray-100 px-6 py-6">
                  <p className="text-gray-700 leading-relaxed text-base">
                    {faq.answer}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>

       
      </div>
    </section>
  );
};

export default PartnershipFAQ;
