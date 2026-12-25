import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/projects';

const ProjectsFAQ = ({ preview }) => {
  const t = useSection(WORDS, 'faq', preview);
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = t.items;

  if (t.hidden) return null;

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <HelpCircle className="w-8 h-8 text-[#004fa2]" />
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900">
              {t.title}
            </h2>
          </div>
          <p className="text-lg text-gray-600">
            {t.text}
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div 
              key={index}
              className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200 group"
              >
                <h3 className="font-semibold text-gray-900 pr-4 text-base group-hover:text-[#004fa2] transition-colors">
                  {faq.question}
                </h3>
                <div className="flex-shrink-0">
                  {openIndex === index ? (
                    <ChevronUp className="text-[#004fa2]" size={20} />
                  ) : (
                    <ChevronDown className="text-gray-500 group-hover:text-[#004fa2]" size={20} />
                  )}
                </div>
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-5 bg-gray-50">
                  <div className="pt-3">
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsFAQ;
