/** Blog page: see text.js for the format. */
export default {
  page: 'blog',
  title: 'Blog page',
  path: '/blog',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/download.jpg' },
        label: { label: 'Small label', value: 'Zyra Tech Hub blog' },
        title: { label: 'Heading', value: 'Insights & stories from ZyraTech' },
        text: {
          label: 'Text',
          value: 'Explore our journey in tech education, innovation, and community impact through articles, project showcases, and success stories.',
          rows: 3,
        },
      },
    },
  },
};
