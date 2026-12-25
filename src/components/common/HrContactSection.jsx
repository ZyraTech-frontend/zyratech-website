import { Mail } from 'lucide-react';
import useSiteDetails from '../../hooks/useSiteDetails';
import { BUILT_IN_HR_PHOTO } from '../../utils/siteDetails';
import useSection from '../../content/pageText/useSection';
import WORDS from '../../content/pageText/shared';

// The person comes from Settings > Contact (C-111)
const HrContactSection = ({ preview }) => {
  const t = useSection(WORDS, 'hr', preview);
  const { hrName, hrTitle, hrEmail, hrPhotoUrl } = useSiteDetails();

  if (t.hidden) return null;

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center gap-8 lg:gap-12">
          <div className="w-full md:w-2/5 lg:w-2/5">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
              {t.title}
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              Please feel free to contact {hrName}, our {hrTitle} in Ghana. {t.text}
            </p>

            <a
              href={`mailto:${hrEmail}`}
              className="inline-flex items-center gap-3 bg-[#004fa2] hover:bg-[#2A2D7C] text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1"
            >
              <Mail size={20} />
              {t.buttonText}
            </a>
          </div>

          <div className="relative w-full md:w-auto flex justify-center md:justify-start md:ml-12">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <img decoding="async"
                src={hrPhotoUrl || BUILT_IN_HR_PHOTO}
                alt={hrName}
                loading="lazy"
                className="w-full max-w-md md:max-w-none md:w-[580px] h-auto aspect-[3/4] md:aspect-auto md:h-[600px] object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HrContactSection;
