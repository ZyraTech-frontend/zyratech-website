/** Home page: see text.js for the format. */
export default {
  page: 'home',
  title: 'Home page',
  path: '/',
  sections: {
    partners: {
      label: 'Our partners',
      fields: {
        label: { label: 'Small heading', value: 'OUR PARTNERS' },
        title: {
          label: 'Heading',
          value: 'At ZyraTech, our partnerships are the cornerstone of our mission to connect IT talent with global markets.',
          rows: 3,
        },
        logoUrl: { label: 'Partner logo', value: '/images/partnershiplogo.webp' },
        name: { label: 'Partner name', value: 'Royal Klast' },
      },
    },
    different: {
      label: 'Not a classic provider',
      fields: {
        title: { label: 'Heading', value: 'We Are Not A Classic Technology Provider' },
        text: {
          label: 'First paragraph',
          value: 'Unlike classic technology providers, we follow an integrated approach. Our clients work very closely with their ZyraTech teams on a day-to-day basis – as one team!',
          rows: 4,
        },
        text2: {
          label: 'Second paragraph',
          value: "Our goal is to establish long-term strategic partnerships adjusted to our client's individual needs, whether it's specific technical expertise, scaling opportunities or agile enablement. By adapting our training to the in-demand skills of our client base, we are able to provide sustainable and individual solutions for our clients to drive forward their digital agenda.",
          optional: true,
          rows: 4,
        },
        buttonText: { label: 'Button', value: 'Learn more' },
        buttonPath: { label: 'Button opens', value: '/about' },
        imageUrl: { label: 'Picture', value: '/images/hero1.webp' },
      },
    },
    services: {
      label: 'Services heading',
      fields: {
        title: { label: 'Heading', value: 'Our Services' },
        text: { label: 'Text', value: 'Comprehensive technology solutions tailored to drive your digital transformation', rows: 2 },
        buttonText: { label: 'Button', value: 'Learn More' },
      },
    },
    benefits: {
      label: 'Benefits heading',
      fields: {
        label: { label: 'Small label', value: 'Why Choose ZyraTech' },
        title: { label: 'Heading', value: 'Benefits Of Working With Us' },
        text: { label: 'Text', value: 'Drive Forward Your Digital Agenda While Creating Social Impact', rows: 2 },
        buttonText: { label: 'Button', value: 'Learn More' },
      },
    },
    testimonials: {
      label: 'Testimonials heading',
      fields: {
        title: { label: 'Heading', value: 'What Our Community Says' },
        text: { label: 'Text', value: "Hear from the tech professionals we've helped transform their careers and businesses across Ghana.", rows: 2 },
      },
    },
  },
};
