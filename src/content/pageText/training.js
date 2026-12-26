/** Training page: see text.js for the format. */
export default {
  page: 'training',
  title: 'Training page',
  path: '/training',
  sections: {
    hero: {
      label: 'Top banner',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/traininghr.webp' },
        title: { label: 'Heading, first line', value: 'Professional Training for' },
        title2: { label: 'Heading, second line', value: 'Modern Tech Skills', optional: true },
        subtitle: { label: 'Small heading', value: 'Elevate Your Capabilities' },
        text: {
          label: 'Text',
          value: 'Industry-relevant programs in DevOps, Cloud Computing, Web Development, and more. Transform your workforce into tech leaders.',
          rows: 3,
        },
        buttonText: { label: 'First button', value: 'Explore Programs' },
        buttonPath: { label: 'First button opens', value: '/training/programs' },
        button2Text: { label: 'Second button', value: 'Get Quote' },
        button2Path: { label: 'Second button opens', value: '/training/programs' },
      },
    },
    about: {
      label: 'About the training',
      fields: {
        title: { label: 'Heading', value: 'About ZyraTech Training' },
        text: {
          label: 'Text',
          value: "At ZyraTech, we're committed to transforming the tech landscape in Ghana and beyond. Our training programs offer modern learning environments tailored to tech enthusiasts and professionals eager to make their mark in the tech industry. Whether you're just starting out or looking to enhance your existing skills, our academy is designed to take you to the next level.",
          rows: 5,
        },
        whyTitle: { label: 'Second heading', value: 'Why Choose ZyraTech' },
        imageUrl: { label: 'First picture', value: '/images/training1.webp' },
        image2Url: { label: 'Second picture', value: '/images/kal.webp' },
        teamTitle: { label: 'Team heading', value: 'Our Training Team' },
        teamText: {
          label: 'Team, first paragraph',
          value: "Our team comprises seasoned professionals who bring a wealth of knowledge and real-world experience to every session. With a deep understanding of the industry's demands, our trainers go beyond the basics, offering insights that you won't find in any textbook.",
          rows: 4,
        },
        teamText2: {
          label: 'Team, second paragraph',
          value: "At ZyraTech, you're not just learning from experts—you're learning from people who are shaping the future of tech.",
          rows: 3,
          optional: true,
        },
        teamImageUrl: { label: 'Team picture', value: '/images/masco.webp' },
        nextTitle: { label: 'Last heading', value: 'Ready to take the next step in your tech career?' },
        nextText: {
          label: 'Last text',
          value: 'Explore our diverse range of training programs, tailored to meet the needs of aspiring developers, cloud engineers, and digital professionals. From internship programs to specialized programs in software engineering and beyond, we have something for everyone.',
          rows: 4,
        },
        buttonText: { label: 'Button', value: 'Explore Training Programs' },
        buttonPath: { label: 'Button opens', value: '/training/programs' },
      },
      lists: {
        items: {
          one: 'reason',
          fixed: true,
          fields: { title: { label: 'Title' }, text: { label: 'Text', rows: 4 }, short: { label: 'Short text for phones' } },
          values: [
            {
              title: 'Industry-Relevant Curriculum',
              text: "Our training programs are designed in close collaboration with industry experts to ensure you're learning skills that matter most in today's tech world. We focus on real-world applications, giving you practical experience needed to excel in your career.",
              short: 'Real-world skills from industry experts.',
            },
            {
              title: 'Hands-On Learning',
              text: "Our programs are packed with projects, labs, and exercises that allow you to apply what you've learned practically. Upon completion of any of our programs, you'll have a robust portfolio to highlight your professionalism.",
              short: 'Projects & labs to build your portfolio.',
            },
            {
              title: 'Career Support',
              text: 'Beyond technical training, we provide career development support to help you prepare for your next step.',
              short: 'Help preparing for your next step.',
            },
            {
              title: 'Experienced Mentors',
              text: "At ZyraTech, you'll learn from the best. Our instructors are not just teachers; they are industry practitioners who bring years of experience and a passion for mentoring the next generation of tech professionals.",
              short: 'Learn from industry practitioners.',
            },
            {
              title: 'Inclusive Learning Environment',
              text: "We are committed to creating an inclusive learning environment where everyone can thrive. Whether you're a beginner or looking to advance your skills, our supportive community ensures you'll receive the encouragement and resources you need to succeed.",
              short: 'Supportive community for all levels.',
            },
            {
              title: 'Committed to Social Impact',
              text: "When you choose ZyraTech, you're also contributing to a larger mission. We are dedicated to making a positive impact by providing quality tech education and creating employment opportunities in underserved communities.",
              short: 'Opportunities for underserved communities.',
            },
          ],
        },
      },
    },
    story: {
      label: 'Graduate story',
      fields: {
        imageUrl: { label: 'Photo', value: '/images/trainingtest.webp' },
        title: { label: 'Heading', value: 'Transforming Careers Through Training' },
        text: {
          label: 'Their words',
          value: '"My journey at ZyraTech transformed my career completely. In just six months, I developed my skills in software development and was offered a position as a Full Stack Developer. The training and mentorship I received was exceptional."',
          rows: 5,
        },
        name: { label: 'Name', value: 'ZyraTech Graduate' },
        role: { label: 'Who they are', value: 'Full Stack Development Programme', optional: true },
      },
    },
    benefits: {
      label: 'Transform your workforce',
      fields: {
        title: { label: 'Heading', value: 'Transform Your Workforce' },
        text: {
          label: 'Text',
          value: 'Our training programs deliver measurable business results through skill development, team building, and technological advancement',
          rows: 3,
        },
        callTitle: { label: 'Blue banner heading', value: 'Ready to Transform Your Team?' },
        callText: {
          label: 'Blue banner text',
          value: 'Give your team practical skills through our professional training programs. Start your transformation journey today.',
          rows: 4,
        },
        buttonText: { label: 'Button', value: 'Get Started Now' },
        buttonPath: { label: 'Button opens', value: '/training/programs' },
      },
      lists: {
        items: {
          one: 'benefit',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            {
              title: 'Increased Productivity',
              description: 'Build your team\'s skills with practical, hands-on training that directly applies to your business challenges.',
            },
            {
              title: 'Team Cohesion',
              description: 'Build stronger, more collaborative teams through shared learning experiences and common technical foundations.',
            },
            {
              title: 'Goal Alignment',
              description: 'Align technical skills with business objectives to ensure training delivers measurable ROI and strategic value.',
            },
            {
              title: 'Industry Recognition',
              description: "Gain recognized certifications and credentials that enhance your company's reputation and employee career paths.",
            },
            {
              title: 'Flexible Scheduling',
              description: 'Training programs designed around your business needs with flexible timing, location, and delivery formats.',
            },
            {
              title: 'Future-Proof Skills',
              description: 'Stay ahead of technology trends with cutting-edge training in emerging technologies and best practices.',
            },
          ],
        },
      },
    },
    course: {
      label: 'Pictures on every course page',
      path: '/training/programs',
      noHide: true,
      fields: {
        applyUrl: { label: 'Beside "How to apply"', value: '/images/image2.webp' },
        worksUrl: { label: 'Beside "How the program works"', value: '/images/image1.webp' },
      },
    },
  },
};
