/** Impact page: see text.js for the format. */
export default {
  page: 'impact',
  title: 'Impact page',
  path: '/impact',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/image1.webp' },
        title: { label: 'Heading, first line', value: 'Our Values' },
        highlight: { label: 'Heading, blue line', value: 'what guides us', optional: true },
        text: { label: 'Text', value: 'Our values shape how we teach, how we partner, and how we build technology that serves real needs.', rows: 3 },
      },
    },
    stats: {
      label: 'Impact figures heading',
      noHide: true,
      fields: {
        title: { label: 'Heading', value: 'Our Impact' },
        text: {
          label: 'Text',
          value: 'We measure success not by numbers, but by transformation. Our achievements in education, internships, and professional services.',
          rows: 3,
        },
        buttonText: { label: 'Button', value: 'Support Our Mission' },
        buttonPath: { label: 'Button opens', value: '/partner' },
      },
    },
    community: {
      label: 'The community',
      fields: {
        title: { label: 'Heading', value: 'The ZyraTech Community' },
        text: {
          label: 'Text',
          value: 'The ZyraTech community is a vibrant and diverse network of learners, mentors, educators, and partners dedicated to building practical skills and technology solutions that matter. United by a common goal, we collaborate across different backgrounds and perspectives—working together to create opportunity, strengthen local innovation, and build a more connected future through technology.',
          rows: 5,
        },
      },
    },
    values: {
      label: 'Our values',
      fields: {
        title: { label: 'Heading', value: 'Our Values' },
        text: { label: 'Text', value: 'We have five fundamental beliefs that drive our work, shape our culture, and guide our actions.', rows: 3 },
      },
      lists: {
        items: {
          one: 'value',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 4 } },
          values: [
            {
              title: 'Diversity',
              description: 'We believe growth and innovation happen when we embrace different backgrounds, experiences, and ideas. We build an environment of respect and open-mindedness where everyone can learn and contribute.',
            },
            {
              title: 'Collaboration',
              description: 'We work hand-in-hand with learners and media partners, like Royal Klast Group, to deliver solutions with real impact.',
            },
            {
              title: 'Excellence',
              description: 'We strive for high quality in our code, cloud deployments, and research frameworks—aiming to exceed expectations through professional discipline.',
            },
            {
              title: 'Integrity',
              description: 'We act with honesty and consistency. We communicate transparently and take responsibility for our work, our outcomes, and our commitments.',
            },
            {
              title: 'Passion',
              description: 'We are driven by purpose. Passion fuels our energy to keep learning, to go the extra mile, and to build technology that improves lives.',
            },
          ],
        },
      },
    },
    people: {
      label: 'Community voices heading',
      fields: {
        title: { label: 'Heading', value: 'Voices from Our Community' },
        text: { label: 'Text', value: 'Our values come alive through the people who learn with us, build with us, and partner with us.', rows: 3 },
      },
    },
    living: {
      label: 'How we live our values',
      fields: {
        title: { label: 'Heading', value: 'How We Live Our Values' },
        text: {
          label: 'Text',
          value: 'Our values are not just words. They guide how we show up for our learners, how we collaborate with partners, and how we build solutions.',
          rows: 3,
        },
        linkText: { label: 'Link words', value: 'Read more' },
      },
      lists: {
        items: {
          one: 'card',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 }, linkPath: { label: 'Link opens' } },
          values: [
            {
              title: 'Learning by doing',
              description: 'We create hands-on experiences that help learners build confidence, teamwork, and real-world problem-solving skills.',
              linkPath: '/blog',
            },
            {
              title: 'Building with community',
              description: 'We collaborate with schools, mentors, and partners to design initiatives that are grounded in local context and real needs.',
              linkPath: '/blog',
            },
            {
              title: 'Quality that lasts',
              description: 'We focus on craftsmanship and continuous improvement—so what we teach and build can be trusted and scaled.',
              linkPath: '/blog',
            },
          ],
        },
      },
    },
  },
};
