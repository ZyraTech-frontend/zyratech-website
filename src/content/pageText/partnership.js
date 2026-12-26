/** Partnership page: see text.js for the format. */
export default {
  page: 'partnership',
  title: 'Partnership page',
  path: '/partner',
  sections: {
    stories: {
      label: 'Partnership stories heading',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Partnership Stories' },
        text: { label: 'Text', value: 'See how our partners are creating real impact', rows: 2 },
      },
    },
    partners: {
      label: 'Our partners',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Our Partners' },
        text: { label: 'Text', value: 'At ZyraTech, our partnerships are the cornerstone of our mission to connect IT talent with global markets.', rows: 3 },
        logosUrl: { label: 'Picture shown while no partner logos are added', value: '/images/partnershiplogo.webp' },
        closing: {
          label: 'Line under the logos',
          value: 'Join a growing community of organizations committed to driving innovation and creating positive social impact across Africa.',
          rows: 3,
        },
      },
    },
    call: {
      label: 'Blue banner',
      fields: {
        title: { label: 'Heading', value: 'Ready to Make an Impact?' },
        text: { label: 'Text', value: "Let's discuss how we can work together to transform Africa's tech landscape.", rows: 2 },
        buttonText: { label: 'Button', value: 'Start Partnership' },
        buttonPath: { label: 'Button opens', value: '/partner/apply' },
      },
    },
    faq: {
      label: 'Questions',
      fields: {
        title: { label: 'Heading', value: 'Frequently Asked Questions' },
        text: { label: 'Text', value: 'Find answers to common questions about our partnership programs and how we can work together.', rows: 2 },
      },
      lists: {
        items: {
          one: 'question',
          fields: { question: { label: 'Question' }, answer: { label: 'Answer. {email} becomes your contact email', rows: 4 } },
          values: [
            {
              question: 'What types of partnerships does ZyraTech offer?',
              answer: "We offer flexible partnerships including corporate sponsorships, technology collaborations, community partnerships, and educational collaborations. Each can be customized to your organization's goals.",
            },
            {
              question: 'How do I get started?',
              answer: 'Contact us at {email} or click "Start Partnership" to fill out an application. We\'ll discuss your goals and create a customized partnership plan.',
            },
            {
              question: 'What are the partnership benefits?',
              answer: 'Benefits include brand visibility, community impact, networking opportunities, and access to our ecosystem of innovators and entrepreneurs.',
            },
            {
              question: 'Can we customize a partnership?',
              answer: "Absolutely! We work with each partner to create a unique arrangement that aligns with both organizations' missions and goals.",
            },
            {
              question: 'How do you measure partnership success?',
              answer: 'We track metrics like students trained, projects completed, jobs created, and community impact. We provide regular reports to all partners.',
            },
          ],
        },
      },
    },
  },
};
