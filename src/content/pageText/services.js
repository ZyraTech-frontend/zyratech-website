/** Our Services page: see text.js for the format. */
export default {
  page: 'services',
  title: 'Our Services page',
  path: '/our-services',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/Gemini_Generated_Image_7f3aff7f3aff7f3a.webp' },
        title: { label: 'Heading', value: 'Our Services' },
        text: {
          label: 'Text',
          value: 'We help organizations design, build, and scale technology that performs — combining engineering rigor, practical delivery, and a partnership-first approach.',
          rows: 4,
        },
        buttonText: { label: 'First button', value: 'Get Started' },
        buttonPath: { label: 'First button opens', value: '/contact' },
        button2Text: { label: 'Second button', value: 'Engagement Models' },
        button2Path: { label: 'Second button opens', value: '/collaboration-models' },
      },
    },
    list: {
      label: 'Above the services',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Our Services' },
        text: {
          label: 'Text',
          value: 'Our forward-thinking approach and commitment to reliability make us a trusted partner for enhancing your business through technology. Explore how ZyraTech Services can transform your operations and propel you towards your strategic objectives.',
          rows: 4,
        },
      },
    },
    why: {
      label: 'Why partners choose us',
      fields: {
        title: { label: 'Heading', value: 'Why partners choose' },
        title2: { label: 'Heading, last words', value: 'Zyra Tech Hub', optional: true },
        text: {
          label: 'Text',
          value: 'Based in Koforidua, Ghana, we combine hands-on training and internship talent with professional IT delivery—helping schools, businesses, and communities ship solutions that work in the real world.',
          rows: 4,
        },
        offerTitle: { label: 'Side box heading', value: 'Our value proposition' },
        buttonText: { label: 'Button', value: 'Apply as a partner' },
        buttonPath: { label: 'Button opens', value: '/partner/apply' },
      },
      lists: {
        items: {
          one: 'reason',
          fields: { title: { label: 'Title' }, text: { label: 'Text', rows: 3 } },
          values: [
            { title: 'Reliable delivery', text: 'Robust processes and QA to deliver predictable outcomes—from planning to deployment.' },
            { title: 'Local teams', text: 'On-the-ground teams who understand context and execution across Ghana.' },
            { title: 'Market experience', text: 'Support for rollout and scaling—especially across schools, SMEs, and community programs.' },
            { title: 'Impact focus', text: 'Every partnership strengthens skills development and creates pathways for Ghana’s tech talent.' },
          ],
        },
        offers: {
          one: 'offer',
          fields: { title: { label: 'Title' }, text: { label: 'Text', rows: 2 } },
          values: [
            { title: 'Education + internship pipeline', text: 'practical training that builds job-ready skills and delivery capacity.' },
            { title: 'IT, networking & software delivery', text: 'websites, systems, and infrastructure support tailored to your needs.' },
            { title: 'Flexible partnership models', text: 'project delivery, capacity building, and co-delivery designed for long-term impact.' },
          ],
        },
      },
    },
  },
};
