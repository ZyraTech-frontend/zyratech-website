/** Contact page: see text.js for the format. */
export default {
  page: 'contact',
  title: 'Contact page',
  path: '/contact',
  sections: {
    hero: {
      label: 'Heading and form',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Contact Zyra Tech Hub' },
        text: {
          label: 'Text',
          value: "Let's build something great together. Reach out to us for partnerships, internships, services, or any inquiries.",
          rows: 3,
        },
        note: { label: 'Line under the form', value: 'We respond within 24 business hours' },
      },
    },
    map: {
      label: 'Map',
      fields: {
        title: { label: 'Heading', value: 'Visit Our Location' },
        text: {
          label: 'Text',
          value: "Located in the heart of Ghana's innovation district. We welcome visits for tours, meetings, and collaboration discussions.",
          rows: 3,
        },
        visitText: { label: 'Button that goes to the contact form', value: 'Schedule Visit' },
        directionsPath: { label: 'Get Directions opens', value: 'https://maps.app.goo.gl/GUM8jHMNA1q3vUDr5?g_st=atm' },
      },
    },
    faq: {
      label: 'Questions',
      fields: { title: { label: 'Heading', value: 'Frequently Asked Questions' } },
      lists: {
        items: {
          one: 'question',
          fields: { question: { label: 'Question' }, answer: { label: 'Answer', rows: 4 } },
          values: [
            {
              question: 'Can illiterate youth join Zyra Tech Hub programs?',
              answer: 'Yes. We design inclusive programs with hands-on learning and mentorship pathways that do not require prior literacy.',
            },
            {
              question: 'Do you accept e-waste donations on-site?',
              answer: 'We accept select components and devices during designated drop-off windows. Please contact us to confirm accepted items.',
            },
            {
              question: 'How can my company collaborate?',
              answer: 'We offer partnerships across education, manufacturing, and events. Share your goals via the form and our team will follow up.',
            },
          ],
        },
      },
    },
  },
};
