/** Gallery page: see text.js for the format. */
export default {
  page: 'gallery',
  title: 'Gallery page',
  path: '/gallery',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/FINAL/0B2A2001-1920.webp' },
        title: { label: 'Heading', value: 'Our Gallery' },
        text: {
          label: 'Text',
          value: 'Explore our journey through innovation, training, and impact. Discover the stories behind our projects and the people who make it happen.',
          rows: 3,
        },
      },
    },
  },
};
