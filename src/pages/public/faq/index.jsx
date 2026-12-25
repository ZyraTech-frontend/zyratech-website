import FaqHero from '../../../components/pages/faq/FaqHero';
import FaqCategories from '../../../components/pages/faq/FaqCategories';
import HrContactSection from '../../../components/common/HrContactSection';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import useSEO from '../../../hooks/useSEO';

const FaqPage = () => {
  useSEO({
    url: '/faq',
    keywords: 'FAQ, frequently asked questions, Zyra Tech Hub help, training questions, IT courses FAQ Ghana'
  });

  return (
    <div className="min-h-screen bg-white">
      <FaqHero />
      <FaqCategories />
      <HrContactSection />
      <NewsletterHero />
    </div>
  );
};

export default FaqPage;
