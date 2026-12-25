import useSection from '../../../content/pageText/useSection';
import WORDS from '../../../content/pageText/faq';
const FaqHero = ({ preview }) => {
  const t = useSection(WORDS, 'hero', preview);
  return (
    <section className="pt-16 sm:pt-20 lg:pt-24 pb-6 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-black mb-4">
            {t.title}
          </h1>
          <p className="text-base text-gray-600">
            {t.text}
          </p>
        </div>

      </div>
    </section>
  );
};

export default FaqHero;

