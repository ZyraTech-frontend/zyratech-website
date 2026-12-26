/** Every page whose words are edited in Website > Page text, with the part of the website that shows each section (C-114). */
import shared from '../../../content/pageText/shared';
import home from '../../../content/pageText/home';
import training from '../../../content/pageText/training';
import projects from '../../../content/pageText/projects';
import contact from '../../../content/pageText/contact';
import jobs from '../../../content/pageText/jobs';
import blog from '../../../content/pageText/blog';
import gallery from '../../../content/pageText/gallery';
import faq from '../../../content/pageText/faq';
import programs from '../../../content/pageText/programs';
import impact from '../../../content/pageText/impact';
import services from '../../../content/pageText/services';
import collaboration from '../../../content/pageText/collaboration';
import partnership from '../../../content/pageText/partnership';
import quality from '../../../content/pageText/quality';
import search from '../../../content/pageText/search';
import SearchPreview from './SearchPreview';
import NewsletterHero from '../../pages/home/NewsletterHero';
import HrContactSection from '../../common/HrContactSection';
import PartnersShowcase from '../../pages/home/PartnersShowcase';
import AboutShowcase from '../../pages/home/AboutShowcase';
import ServicesShowcase from '../../pages/home/ServicesShowcase';
import BenefitsShowcase from '../../pages/home/BenefitsShowcase';
import TestimonialsSection from '../../pages/home/TestimonialsSection';
import TrainingHero from '../../pages/training/TrainingHero';
import TrainingAbout from '../../pages/training/TrainingAbout';
import TrainingTestimonial from '../../pages/training/TrainingTestimonial';
import TrainingBenefits from '../../pages/training/TrainingBenefits';
import NewProjectsHero from '../../pages/projects/NewProjectsHero';
import WhatWeBuild from '../../pages/projects/WhatWeBuild';
import PortfolioShowcase from '../../pages/projects/PortfolioShowcase';
import HowItWorks from '../../pages/projects/HowItWorks';
import PricingSection from '../../pages/projects/PricingSection';
import ProjectsFAQ from '../../pages/projects/ProjectsFAQ';
import ContactHero from '../../pages/contact/ContactHero';
import MapSection from '../../pages/contact/MapSection';
import ContactFAQ from '../../pages/contact/FAQ';
import JobsHero from '../../pages/jobs/JobsHero';
import JobsList from '../../pages/jobs/JobsList';
import BlogHero from '../../pages/blog/BlogHero';
import GalleryHero from '../../pages/gallery/GalleryHero';
import FaqHero from '../../pages/faq/FaqHero';
import ImpactHeroSection from '../../pages/impact/ImpactHeroSection';
import ImpactStats from '../../pages/home/ImpactStats';
import ImpactCommunitySection from '../../pages/impact/ImpactCommunitySection';
import ImpactValuesSection from '../../pages/impact/ImpactValuesSection';
import ImpactPeopleHighlightsSection from '../../pages/impact/ImpactPeopleHighlightsSection';
import ImpactLivingSection from '../../pages/impact/ImpactLivingSection';
import OurServicesHeroSection from '../../../pages/public/our-services/components/OurServicesHeroSection';
import ServicesGridSection from '../../../pages/public/our-services/components/ServicesGridSection';
import WhyPartnersChooseUsSection from '../../../pages/public/our-services/components/WhyPartnersChooseUsSection';
import CollaborationHeroSection from '../../pages/collaboration-models/CollaborationHeroSection';
import CollaborationModelsNavSection from '../../pages/collaboration-models/CollaborationModelsNavSection';
import CollaborationTestimonialSection from '../../pages/collaboration-models/CollaborationTestimonialSection';
import CollaborationProcessSection from '../../pages/collaboration-models/CollaborationProcessSection';
import PartnershipStories from '../../pages/partnership/PartnershipStories';
import PartnersRecognition from '../../pages/partnership/PartnersRecognition';
import PartnershipCTA from '../../pages/partnership/PartnershipCTA';
import PartnershipFAQ from '../../pages/partnership/PartnershipFAQ';

// A section whose words sit all over a page has no view: the editor names the page to look at instead
/** Pages with a `team` belong to that team, not Media (C-128, C-130); the API checks the same (OWNERS in pageText.ts). */
export const PAGES = [
  { def: home, views: { partners: PartnersShowcase, different: AboutShowcase, services: ServicesShowcase, benefits: BenefitsShowcase, testimonials: TestimonialsSection } },
  { def: training, team: 'training', views: { hero: TrainingHero, about: TrainingAbout, story: TrainingTestimonial, benefits: TrainingBenefits } },
  { def: programs, team: 'training' },
  { def: projects, team: 'projects', views: { hero: NewProjectsHero, build: WhatWeBuild, portfolio: PortfolioShowcase, steps: HowItWorks, pricing: PricingSection, faq: ProjectsFAQ } },
  { def: contact, views: { hero: ContactHero, map: MapSection, faq: ContactFAQ } },
  { def: jobs, team: 'jobs', views: { hero: JobsHero, list: JobsList } },
  { def: blog, views: { hero: BlogHero } },
  { def: gallery, views: { hero: GalleryHero } },
  { def: faq, views: { hero: FaqHero } },
  { def: quality },
  { def: impact, views: { hero: ImpactHeroSection, stats: ImpactStats, community: ImpactCommunitySection, values: ImpactValuesSection, people: ImpactPeopleHighlightsSection, living: ImpactLivingSection } },
  { def: services, views: { hero: OurServicesHeroSection, list: ServicesGridSection, why: WhyPartnersChooseUsSection } },
  { def: collaboration, views: { hero: CollaborationHeroSection, models: CollaborationModelsNavSection, quote: CollaborationTestimonialSection, process: CollaborationProcessSection } },
  { def: partnership, views: { stories: PartnershipStories, partners: PartnersRecognition, call: PartnershipCTA, faq: PartnershipFAQ } },
  { def: shared, views: { newsletter: NewsletterHero, hr: HrContactSection } },
  { def: search, Preview: SearchPreview },
];
