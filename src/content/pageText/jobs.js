/** Jobs page: see text.js for the format. */
export default {
  page: 'jobs',
  title: 'Jobs page',
  path: '/jobs',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/jobb.jpg' },
        title: { label: 'Heading', value: 'Build Your Career With Us' },
        text: {
          label: 'Text',
          value: 'Join ZyraTech and be part of a mission to empower innovators and transform communities across Africa through technology and innovation.',
          rows: 3,
        },
        buttonText: { label: 'First button', value: 'Explore Roles' },
        buttonPath: { label: 'First button opens', value: '#explore-roles' },
        button2Text: { label: 'Second button', value: 'Our Culture' },
        button2Path: { label: 'Second button opens', value: '#life-at-zyratech' },
      },
    },
    list: {
      label: 'Above the job list',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Explore Opportunities' },
        text: {
          label: 'Text',
          value: 'Join our mission to empower innovators and transform communities across Africa. Discover career opportunities that align with your passion for technology and social impact.',
          rows: 3,
        },
      },
    },
  },
};
