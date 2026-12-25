/**
 * The About page, edited in Website > About page (C-113). Same text as the API (src/modules/content/about.ts),
 * used until the saved page arrives or if it can't be loaded. An empty imageUrl = the picture built into the website.
 */
export const DEFAULT_ABOUT = {
  hero: {
    title: 'Building the Next Generation',
    highlight: 'of Tech Talent',
    text: 'We bridge the gap between education and industry through comprehensive training, professional internships, and real-world projects—empowering individuals and organizations with job-ready digital skills.',
    imageUrl: '',
  },
  mission: {
    hidden: false,
    title: 'Our Mission',
    text: 'Our mission is to drive technological transformation across Ghana by bridging the gap between education and industry through Software Engineering, Cloud Infrastructure, and Academic Research.',
  },
  why: {
    hidden: false,
    title: 'Why We Chose Ghana',
    text: "Ghana's accelerating urbanization is converging populations with enhanced infrastructure, expanding digital connectivity, and improved educational access—creating an ideal environment for skills development and technology-driven economic transformation.",
    linkText: 'Learn More About Our Impact',
    linkPath: '/impact',
    text2: "We develop programs tailored to local market demands, partner with businesses to co-design training curricula, and empower startups through strategic mentorship, drawing on our founder's experience as a Tech Educator and former Teaching Assistant at Koforidua Technical University.",
  },
  milestones: {
    hidden: false,
    title: 'Our Milestones',
    imageUrl: '',
    items: [
      { title: 'Expansions to New Regions', text: 'Expanding across Ghana represents a pivotal milestone in our mission to democratize digital opportunities for local talent. Through state-of-the-art facilities in Koforidua and beyond, we are cultivating the next generation of tech professionals and driving innovation across the region.' },
      { title: 'Successful Projects', text: 'We deliver transformative, cutting-edge solutions for clients across the globe. Our comprehensive service portfolio showcases deep technical expertise spanning multiple industries and emerging technology domains.' },
      { title: 'Strategic Partnerships', text: 'Strategic alliances with leading global organizations amplify our ability to deliver world-class services while creating valuable career pathways and industry networks for our trainees.' },
      { title: 'Awards and Recognition', text: "Our commitment to excellence has garnered prestigious awards and international recognition, underscoring our transformative impact on Africa's tech ecosystem and our leadership in driving sustainable development across the continent." },
    ],
  },
  story: {
    hidden: false,
    title: 'We’re Impacting The Local Economy!',
    text: '"In 2024, a business moved into the office building across the street. Below the company sign “ZyraTech”, it said, “IT Service Company”. I didn’t exactly know what they were doing. But now I know many people who work there. They come to shop with me regularly. I doubled my shop area in 2025! I also built a storage room for my fruit. Just look around – the fruit varieties in the assortment have grown quite a bit."',
    name: 'Theresa',
    role: 'Foodshop Owner in Koforidua',
    imageUrl: '',
  },
  banner: {
    hidden: false,
    title: 'Building a Sustainable Tech Ecosystem',
    title2: 'To Drive Economic Growth Across Ghana',
    linkText: 'Learn More',
    linkPath: '/impact',
  },
  timeline: {
    hidden: false,
    title: "Started in 2024 - Now We're Here!",
    items: [
      { year: '2024', title: 'Inception', text: 'Start of operations in Koforidua, Ghana. First cohort starts training at the Zyra Tech Training Academy.' },
      { year: '2025', title: 'Service Centre & Expansion', text: 'Service Centre opens in Koforidua. Expansion to new cities; satellite offices and cohorts start training.' },
      { year: '2026', title: 'Growth & Scaling', text: 'Collaboration with local partners to train thousands and open new offices in key cities across Ghana.' },
    ],
  },
};
export const ABOUT_PICTURES = { hero: '/images/image1.webp', milestones: '/images/aboutmilstone.webp', story: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200' };
// The story picture is a stock photo: /images/testimonial.webp was never added, so visitors always saw this one

const KEY = 'zth_about';

/** Saved sections over the defaults, so a missing part never leaves a gap or breaks the page. */
export const mergeAbout = (saved) => Object.fromEntries(Object.entries(DEFAULT_ABOUT).map(([name, section]) => {
  const merged = { ...section, ...(saved?.[name] || {}) };
  if (section.items && !merged.items?.length) merged.items = section.items;
  return [name, merged];
}));

/** The copy from the last visit, so old text doesn't flash before the new one loads. */
export const readSavedAbout = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
};
export const rememberAbout = (about) => {
  try { localStorage.setItem(KEY, JSON.stringify(about)); } catch { /* storage blocked: the defaults show first */ }
};
