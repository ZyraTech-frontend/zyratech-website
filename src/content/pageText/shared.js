/** On many pages: see text.js for the format. */
export default {
  page: 'shared',
  title: 'On many pages',
  path: '/',
  sections: {
    newsletter: {
      label: 'Newsletter sign-up',
      fields: {
        title: { label: 'Heading', value: 'Subscribe to Our Newsletter' },
        text: {
          label: 'Text',
          value: 'Stay updated with our latest training programs, industry insights, and exclusive offers. Join our community of tech professionals in Ghana.',
          rows: 4,
        },
        note: { label: 'Small print', value: 'By subscribing, you agree to our privacy policy. You can unsubscribe at any time.', rows: 2 },
      },
    },
    hr: {
      label: 'Contact HR',
      fields: {
        title: { label: 'Heading', value: 'Do you have any questions?' },
        text: {
          label: 'Text after the first sentence',
          value: "We're here to help you with any questions about our training programs and enrollment process.",
          rows: 3,
          optional: true,
        },
        buttonText: { label: 'Button', value: 'Contact Us' },
      },
    },
    strips: {
      label: 'Picture strips between sections',
      noHide: true,
      fields: {
        strip1Url: { label: 'Strip 1 – Home, About, Services, Collaboration, a course', value: '/images/parallax1.webp' },
        strip2Url: { label: 'Strip 2 – Home, Services, Impact, a course', value: '/images/parallax2.webp' },
        strip3Url: { label: 'Strip 3 – Home, About, Training, Work with us, Impact', value: '/images/parallax3.webp' },
        strip4Url: { label: 'Strip 4 – Work with us, Impact', value: '/images/parallax4.webp' },
        strip5Url: { label: 'Strip 5 – Impact', value: '/images/parallax5.webp' },
        strip6Url: { label: 'Strip 6 – Training', value: '/images/parallax6.webp' },
        strip7Url: { label: 'Strip 7 – Training, About', value: '/images/parallax7.webp' },
        strip8Url: { label: 'Strip 8 – Training, About, Collaboration', value: '/images/parallax8.webp' },
        strip9Url: { label: 'Strip 9 – About, Collaboration, a course', value: '/images/parallax9.webp' },
        strip10Url: { label: 'Strip 10 – About, Services, Collaboration, a course', value: '/images/parallax10.webp' },
      },
    },
  },
};
