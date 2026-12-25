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
  },
};
