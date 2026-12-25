/** Engagement models page: see text.js for the format. */
export default {
  page: 'collaboration',
  title: 'Engagement models page',
  path: '/collaboration-models',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Picture', value: '/images/Gemini_Generated_Image_7f3aff7f3aff7f3a.webp' },
        title: { label: 'Heading', value: 'Our Engagement Models Seamlessly Integrate With Your Operations' },
        text: {
          label: 'Text',
          value: "At ZyraTech, we understand that every business has unique needs, which is why we've developed three flexible engagement models to cater to diverse client requirements. Each model is crafted to offer tailored solutions, ensuring that your organization benefits from enhanced efficiency and successful partnerships. Whether you are looking for dedicated teams, project-based engagements, or a blended approach, our models are designed to integrate seamlessly with your operations.",
          rows: 5,
        },
      },
    },
    models: {
      label: 'The three models',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Our Engagement Models' },
        buttonText: { label: 'Button under each model', value: 'Our Services' },
        buttonPath: { label: 'Button opens', value: '/our-services' },
      },
      lists: {
        items: {
          one: 'model',
          fields: { title: { label: 'Title' }, bullets: { label: 'Points, one per line', rows: 7, max: 2000 }, imageUrl: { label: 'Picture' } },
          values: [
            {
              title: 'General Team Expansion',
              bullets: "Access specialized tech talent to boost your internal productivity and accelerate project timelines without the overhead of traditional hiring.\nThis model offers unmatched flexibility and adaptability, empowering clients to scale their teams efficiently to meet evolving demands.\nOur team members become essential contributors, working side by side with the client's workforce to boost productivity and drive innovation.\nDive into our offerings to see how we can partner with you in driving success and unlocking new opportunities.",
              imageUrl: '/images/image1.webp',
            },
            {
              title: 'Interdisciplinary Development Teams',
              bullets: 'End-to-end project delivery managed by ZyraTech, utilizing Agile methodologies to ensure high-quality, custom-built solutions.\nOur full delivery team is dedicated to managing every aspect of the development process, ensuring seamless integration and execution.\nBy bringing together diverse expertise and agile methodologies, this model ensures projects not only meet but exceed client expectations, driving innovation and success in dynamic business environments.\nDive into our offerings to see how we can partner with you in driving success and unlocking new opportunities.',
              imageUrl: '/images/image2.webp',
            },
            {
              title: 'Strategic Partnership Model',
              bullets: "A unique collaborative approach integrating ZyraTech's technical expertise with strategic media and industry partners like Royal Klast Group to maximize brand impact.\nThis model is designed to harness the collective expertise of an interdisciplinary delivery team, ensuring a comprehensive and seamless development process.\nBy leveraging diverse skills and perspectives, this model stands out as a prime choice for businesses seeking to optimize their operational effectiveness and achieve sustainable success.\nDive into our offerings to see how we can partner with you in driving success and unlocking new opportunities.",
              imageUrl: '/images/image3.webp',
            },
          ],
        },
      },
    },
    quote: {
      label: 'Quote',
      fields: {
        text: {
          label: 'Quote',
          value: 'As a small digital agency with an industry focus, we were looking for a capacity expansion for a new project. After the first exchange with ZyraTech, it quickly became clear that ZyraTech has exactly the competencies we need and that we have the chance to expand our team fundamentally and in the long term in cooperation with ZyraTech.',
          rows: 6,
        },
        name: { label: 'Who said it', value: '– Partner feedback', optional: true },
      },
    },
    process: {
      label: 'Process',
      fields: { title: { label: 'Heading', value: 'Our engagement process' } },
      lists: {
        items: {
          one: 'step',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            { title: 'Discover', description: 'Understand needs, constraints and impact goals.' },
            { title: 'Design', description: 'Co-design the solution and delivery plan.' },
            { title: 'Deliver', description: 'Build, test and deploy the solution.' },
            { title: 'Scale', description: 'Scale with partners and measure impact.' },
          ],
        },
      },
    },
  },
};
