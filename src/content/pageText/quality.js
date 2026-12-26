/** Quality assurance page: see text.js for the format. */
/** Shown until an admin uploads a banner picture. */
export const QA_PICTURE = '/images/workingspace.webp';

export default {
  page: 'quality',
  title: 'Quality assurance page',
  path: '/quality-assurance',
  sections: {
    buttons: {
      label: 'Buttons',
      noHide: true,
      fields: {
        buttonText: { label: 'First banner button', value: 'Start a QA review' },
        buttonPath: { label: 'First banner button opens', value: '/contact' },
        button2Text: { label: 'Second banner button', value: 'QA Training' },
        button2Path: { label: 'Second banner button opens', value: '/training/programs' },
        servicesText: { label: 'Button under each part', value: 'Our Services' },
        servicesPath: { label: 'Button under each part opens', value: '/our-services' },
      },
    },
    tools: {
      label: 'Tools heading',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Tools We Work With' },
        text: {
          label: 'Text',
          value: 'Our comprehensive toolkit spans the entire software development lifecycle, from cloud infrastructure to quality assurance.',
          rows: 3,
        },
      },
    },
  },
};
