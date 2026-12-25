/** Projects page: see text.js for the format. */
export default {
  page: 'projects',
  title: 'Projects page',
  path: '/projects',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/parallax1.webp' },
        title: { label: 'Heading', value: 'Turn Your Ideas Into Reality' },
        text: {
          label: 'Text',
          value: 'Custom projects for students, startups, and businesses. From final year projects to full-scale applications, we build it with you.',
          rows: 3,
        },
        countLabel: { label: 'Under the number of projects', value: 'Projects Delivered', max: 30 },
        success: { label: 'Middle box, big word', value: 'Full', max: 12 },
        successLabel: { label: 'Middle box, words under it', value: 'Source Code Included', max: 30 },
        weeks: { label: 'Last box, big word', value: '2-8', max: 12 },
        weeksLabel: { label: 'Last box, words under it', value: 'Weeks Delivery', max: 30 },
      },
    },
    build: {
      label: 'What we build',
      fields: {
        title: { label: 'Heading', value: 'What We Can Build For You' },
        text: { label: 'Text', value: 'From simple prototypes to complex systems, we handle projects across multiple domains', rows: 2 },
      },
      lists: {
        items: {
          one: 'kind of project',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 }, examples: { label: 'Examples, one per line', rows: 4 } },
          values: [
            {
              title: 'IoT & Hardware',
              description: 'Smart devices, sensors, Arduino/Raspberry Pi projects, automation systems',
              examples: 'Smart irrigation\nHome automation\nEnvironmental monitoring\nSecurity systems',
            },
            {
              title: 'Web Applications',
              description: 'Full-stack web apps, dashboards, e-commerce, management systems',
              examples: 'School portals\nE-commerce sites\nBooking systems\nAdmin dashboards',
            },
            {
              title: 'Mobile Apps',
              description: 'Android & iOS applications for business and personal use',
              examples: 'Delivery apps\nSocial platforms\nFitness trackers\nEducational apps',
            },
            {
              title: 'Data & Analytics',
              description: 'Data visualization, analytics platforms, reporting systems',
              examples: 'Business intelligence\nReal-time dashboards\nData collection\nReport generators',
            },
            {
              title: 'AI & Machine Learning',
              description: 'Intelligent systems, predictions, image recognition, chatbots',
              examples: 'Recommendation systems\nImage classification\nChatbots\nPredictive models',
            },
            {
              title: 'Custom Solutions',
              description: 'Unique projects tailored to your specific needs and requirements',
              examples: 'Research projects\nPrototypes\nProof of concepts\nInnovation challenges',
            },
          ],
        },
      },
    },
    portfolio: {
      label: 'Portfolio heading',
      fields: {
        title: { label: 'Heading', value: 'Our Project' },
        highlight: { label: 'Heading, blue part', value: 'Portfolio', optional: true },
        text: {
          label: 'Text',
          value: 'Explore our collection of successful projects across various industries. From web applications to AI solutions, we bring ideas to life.',
          rows: 3,
        },
      },
    },
    steps: {
      label: 'How it works',
      fields: { title: { label: 'Heading', value: 'How It Works' }, text: { label: 'Text', value: 'Simple, transparent process from idea to launch', rows: 2 } },
      lists: {
        items: {
          one: 'step',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            { title: 'Submit Your Idea', description: 'Fill out our simple form with your project details, requirements, and timeline' },
            { title: 'Get a Quote', description: 'We review your request and provide a detailed quote within 24 hours' },
            { title: 'We Build Together', description: 'Collaborate with our team throughout development with regular updates' },
            { title: 'Launch & Support', description: 'Deploy your project and get ongoing support for a successful launch' },
          ],
        },
      },
    },
    pricing: {
      label: 'Prices',
      fields: {
        title: { label: 'Heading', value: 'Transparent Pricing' },
        text: { label: 'Text', value: 'Affordable rates for students, competitive pricing for businesses', rows: 2 },
        buttonText: { label: 'Button', value: 'Get Started' },
        note: { label: 'Small print', value: 'All prices are in Ghana Cedis (GHS). Final quote depends on project complexity and requirements.', rows: 2 },
      },
      lists: {
        items: {
          one: 'package',
          fixed: true,
          fields: {
            name: { label: 'Name' },
            price: { label: 'Price in GHS, or a word like Custom' },
            description: { label: 'Who it is for' },
            features: { label: 'What is included, one per line', rows: 6 },
          },
          values: [
            {
              name: 'Business Projects',
              price: '10,000 - 30,000',
              description: 'For startups and small businesses',
              features: 'Full-stack applications\nComplex IoT systems\nDatabase integration\n4-8 weeks delivery\nExtended support\nDeployment assistance',
            },
            {
              name: 'Student Projects',
              price: '1,000 - 4,000',
              description: 'Perfect for final year and capstone projects',
              features: 'Basic web or mobile app\nSimple IoT/hardware projects\nDocumentation included\n2-4 weeks delivery\nBasic support\nSource code provided',
            },
            {
              name: 'Enterprise',
              price: 'Custom',
              description: 'Large-scale and custom solutions',
              features: 'Complex systems\nMultiple integrations\nScalable architecture\nFlexible timeline\nDedicated support\nMaintenance packages',
            },
          ],
        },
      },
    },
    faq: {
      label: 'Questions',
      fields: {
        title: { label: 'Heading', value: 'Frequently Asked Questions' },
        text: { label: 'Text', value: 'Everything you need to know about custom projects', rows: 2 },
      },
      lists: {
        items: {
          one: 'question',
          fields: { question: { label: 'Question' }, answer: { label: 'Answer', rows: 4 } },
          values: [
            {
              question: 'Can you help with my final year project?',
              answer: 'Absolutely! We specialize in helping students with final year projects, capstone projects, and thesis work. We work within student budgets and timelines, providing guidance and technical support throughout the process.',
            },
            {
              question: 'How long does it take to complete a project?',
              answer: 'Project timelines vary based on complexity. Simple projects take 2-4 weeks, medium projects 4-6 weeks, and complex projects 6-8 weeks or more. We provide a detailed timeline after reviewing your requirements.',
            },
            {
              question: 'Do I get the source code?',
              answer: 'Yes! You receive full source code, documentation, and deployment instructions. For student projects, we also provide guidance on how to present and defend your project.',
            },
            {
              question: 'What if I need changes after completion?',
              answer: 'All projects include a revision period for minor adjustments. We also offer maintenance packages for ongoing support and feature additions after project delivery.',
            },
            {
              question: 'Can you work with my budget?',
              answer: "We offer flexible pricing, especially for students. Share your budget during the request process, and we'll work with you to find a solution that fits your needs and financial constraints.",
            },
            {
              question: 'Do you provide project documentation?',
              answer: 'Yes! Every project includes comprehensive documentation, user guides, and technical specifications. For academic projects, we provide additional documentation suitable for thesis submission.',
            },
            {
              question: 'What technologies do you use?',
              answer: 'We work with modern technologies including React, Node.js, Python, Arduino, Raspberry Pi, mobile frameworks, and more. We choose the best tech stack based on your project requirements.',
            },
            {
              question: 'Can I be involved in the development process?',
              answer: "Definitely! We encourage collaboration. You'll receive regular updates, can review progress, provide feedback, and learn throughout the development process.",
            },
          ],
        },
      },
    },
    request: {
      label: 'Request form headings',
      noHide: true,
      path: '/projects/request',
      fields: {  },
      lists: {
        items: {
          one: 'package',
          fixed: true,
          fields: { title: { label: 'Heading' }, subtitle: { label: 'Text', rows: 2 }, banner: { label: 'Blue note above the form', rows: 3 } },
          values: [
            {
              title: 'Student Project Request',
              subtitle: "Final year project? Capstone? We'll build it with you.",
              banner: 'Special rates for students! We work with your academic timeline and provide documentation support.',
            },
            {
              title: 'Business Project Request',
              subtitle: 'Full-stack applications, IoT systems, and custom solutions for your business.',
              banner: 'End-to-end project delivery with Agile methodology. Includes extended support and deployment assistance.',
            },
            {
              title: 'Enterprise Solution Request',
              subtitle: 'Large-scale systems with dedicated support and scalable architecture.',
              banner: 'Dedicated account manager, custom timelines, and long-term maintenance packages available.',
            },
          ],
        },
      },
    },
  },
};
