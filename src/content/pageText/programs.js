/** Course group pages: see text.js for the format. */
export default {
  page: 'programs',
  title: 'Course group pages',
  path: '/training/programs',
  sections: {
    all: {
      label: 'All programmes',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/traingbout.webp' },
        title: { label: 'Heading', value: 'Transform Your Career' },
        text: {
          label: 'Text',
          value: 'Unlock your potential with industry-validated training programs designed to empower you with the skills and experience needed to excel in the technology industry.',
          rows: 3,
        },
        buttonText: { label: 'First button', value: 'Discover Your Path' },
        button2Text: { label: 'Second button', value: 'Get Started Today' },
        button2Path: { label: 'Second button opens', value: '/contact' },
        exploreTitle: { label: 'Second heading', value: 'Explore Our Programmes In Ghana' },
        exploreText: {
          label: 'Second text',
          value: 'Unlock your potential with industry-aligned programs designed to bridge the gap between academic theory and practical technology. At ZyraTech, we provide the skills, mentorship, and real-world experience needed to excel in the global digital economy.',
          rows: 4,
        },
        chooseTitle: { label: 'Choosing heading', value: 'How to Choose a Programme' },
        nextTitle: { label: 'Steps heading', value: 'Next Steps' },
      },
      lists: {
        choose: {
          one: 'choice',
          fields: { title: { label: 'Title' }, text: { label: 'Text', rows: 2 } },
          values: [
            { title: 'Basic Programs', text: 'New to tech or starting from zero' },
            { title: 'Intermediate Programs', text: 'You have fundamentals and want to specialize' },
            { title: 'Advanced Programs', text: 'You’re experienced and want expert-level mastery' },
            { title: 'Immersive Internship Programme', text: 'You want real projects and a portfolio' },
            { title: 'Matured Programme', text: 'Career switchers who need flexible learning' },
          ],
        },
        steps: {
          one: 'step',
          fields: { title: { label: 'Title' }, text: { label: 'Text', rows: 2 } },
          values: [
            { title: 'Choose a category', text: 'Pick a category below that matches your experience level.' },
            { title: 'Explore programmes', text: 'Open the category and review the programmes inside it.' },
            { title: 'Open a programme', text: 'View programme details and proceed from there.' },
          ],
        },
        groups: {
          one: 'course group',
          fixed: true,
          fields: { title: { label: 'Title' }, text: { label: 'Text', rows: 3 } },
          values: [
            {
              title: 'Basic Programs',
              text: 'Foundational Digital Literacy — Perfect for absolute beginners. Master the Microsoft Office Suite and core computer skills in just 1 month.',
            },
            {
              title: 'Intermediate Programs',
              text: 'Design & Logic Foundations — Advance your skills in Graphic Design, Python Programming, or Web Design over a 2-month period.',
            },
            {
              title: 'Advanced Programs',
              text: 'Professional Specialization — For those ready for mastery. Intensive 2-3 month tracks in Full-Stack Development, Mobile Apps, or UI/UX Design.',
            },
            {
              title: 'Immersive Internship Programme',
              text: 'Portfolio & Industry Ready — Work on real-world projects and build a portfolio that stands out to global employers.',
            },
            {
              title: 'Matured Programme',
              text: 'Strategic Career Pivot — Designed for working professionals and career changers with flexible, hybrid scheduling.',
            },
          ],
        },
      },
    },
    basic: {
      path: '/training/programs/basic',
      label: 'Basic programmes',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/magggg.webp' },
        title: { label: 'Heading', value: 'Start Your Tech Journey' },
        text: {
          label: 'Text',
          value: 'Build your tech foundation from scratch. No prior experience needed. Start your journey to a rewarding career in technology with our comprehensive beginner-friendly programs.',
          rows: 4,
        },
        buttonText: { label: 'First button', value: 'Explore Basic Programs' },
        button2Text: { label: 'Second button', value: 'View All Programs' },
        button2Path: { label: 'Second button opens', value: '/training/programs' },
        listTitle: { label: 'Above the courses, heading', value: 'Basic Programs' },
        listText: {
          label: 'Above the courses, text',
          value: 'Perfect for beginners and those new to technology. Start your tech journey with our foundational programs.',
          rows: 3,
        },
        whyTitle: { label: 'Reasons heading', value: 'Why Choose Our Basic Programs?' },
        whyText: {
          label: 'Reasons text',
          value: 'Perfect for beginners and those new to technology. Build your foundation with expert-led courses designed to launch your career in tech.',
          rows: 3,
        },
      },
      lists: {
        items: {
          one: 'reason',
          fixed: true,
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            {
              title: 'No Experience Required',
              description: 'We start from the absolute zero, ensuring no student is left behind as we build your digital confidence.',
            },
            { title: 'Expert Instructors', description: 'Learn from industry practitioners who bring years of real-world experience to every session.' },
            {
              title: 'Job-Ready Skills',
              description: 'Gain the practical, foundational skills that employers in Ghana and beyond are looking for today.',
            },
          ],
        },
      },
    },
    intermediate: {
      path: '/training/programs/intermediate',
      label: 'Intermediate programmes',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/advance.webp' },
        title: { label: 'Heading', value: 'Advance Your Career' },
        text: {
          label: 'Text',
          value: 'For experienced professionals ready to specialize and lead. Master advanced concepts and take your technical expertise to the next level.',
          rows: 4,
        },
        buttonText: { label: 'First button', value: 'Explore Intermediate Programs' },
        button2Text: { label: 'Second button', value: 'View All Programs' },
        button2Path: { label: 'Second button opens', value: '/training/programs' },
        listTitle: { label: 'Above the courses, heading', value: 'Intermediate Programs' },
        listText: {
          label: 'Above the courses, text',
          value: 'Perfect for experienced professionals ready to specialize. Advance your career with our comprehensive intermediate programs.',
          rows: 3,
        },
        whyTitle: { label: 'Reasons heading', value: 'Why Choose Our Intermediate Programs?' },
        whyText: {
          label: 'Reasons text',
          value: 'Perfect for professionals with foundational knowledge. Build specialized expertise and leadership skills for career advancement.',
          rows: 3,
        },
      },
      lists: {
        items: {
          one: 'reason',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            { title: 'Advanced Specialization', description: 'Deep dive into specialized technical areas and become an expert' },
            { title: 'Leadership Skills', description: 'Develop the skills needed to lead technical teams and projects' },
            { title: 'Career Acceleration', description: 'Position yourself for senior roles and higher responsibilities' },
          ],
        },
      },
    },
    advanced: {
      path: '/training/programs/advanced',
      label: 'Advanced programmes',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/image3.webp' },
        title: { label: 'Heading', value: 'Master Cutting-Edge Technologies' },
        text: {
          label: 'Text',
          value: 'For seasoned professionals ready to pioneer innovation. Lead technological transformation and become an industry expert.',
          rows: 4,
        },
        buttonText: { label: 'First button', value: 'Explore Advanced Programs' },
        button2Text: { label: 'Second button', value: 'View All Programs' },
        button2Path: { label: 'Second button opens', value: '/training/programs' },
        listTitle: { label: 'Above the courses, heading', value: 'Advanced Programs' },
        listText: {
          label: 'Above the courses, text',
          value: 'For seasoned professionals ready to pioneer innovation. Master cutting-edge technologies and lead digital transformation.',
          rows: 3,
        },
        whyTitle: { label: 'Reasons heading', value: 'Why Choose Our Advanced Programs?' },
        whyText: {
          label: 'Reasons text',
          value: 'Designed for industry veterans and technology pioneers. Master cutting-edge concepts and lead digital transformation initiatives.',
          rows: 3,
        },
      },
      lists: {
        items: {
          one: 'reason',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            { title: 'Expert-Level Mastery', description: 'Become a recognized expert in cutting-edge technologies and methodologies' },
            { title: 'Innovation Leadership', description: 'Lead digital transformation initiatives and drive technological innovation' },
            { title: 'Industry Recognition', description: 'Position yourself as a thought leader and technology pioneer' },
          ],
        },
      },
    },
    internship: {
      path: '/training/programs/internship',
      label: 'Internship',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/image3.webp' },
        title: { label: 'Heading', value: 'Start Your Career' },
        text: {
          label: 'Text',
          value: 'Gain real-world experience through hands-on projects. Build your portfolio and launch your tech career with expert mentorship.',
          rows: 4,
        },
        buttonText: { label: 'First button', value: 'Explore Internship Programme' },
        button2Text: { label: 'Second button', value: 'View All Programs' },
        button2Path: { label: 'Second button opens', value: '/training/programs' },
        listTitle: { label: 'Above the courses, heading', value: 'Immersive Internship Programme' },
        listText: {
          label: 'Above the courses, text',
          value: 'Gain real-world experience through hands-on projects. Build your portfolio and launch your tech career with confidence.',
          rows: 3,
        },
        whyTitle: { label: 'Reasons heading', value: 'Why Choose Our Internship Programme?' },
        whyText: {
          label: 'Reasons text',
          value: 'Perfect for students and recent graduates. Gain practical experience, build your portfolio, and launch your career with confidence.',
          rows: 3,
        },
      },
      lists: {
        items: {
          one: 'reason',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            { title: 'Real Projects', description: 'Work on actual client projects and build your portfolio' },
            { title: 'Expert Mentorship', description: 'One-on-one guidance from industry professionals' },
            { title: 'Certificate', description: 'Industry-recognized certification upon completion' },
            { title: 'Job Placement', description: 'Assistance with job placement and career opportunities' },
          ],
        },
      },
    },
    matured: {
      path: '/training/programs/matured',
      label: 'Matured programmes',
      noHide: true,
      fields: {
        imageUrl: { label: 'Background picture', value: '/images/image3.webp' },
        title: { label: 'Heading', value: 'Transform Your Career' },
        text: {
          label: 'Text',
          value: 'Designed specifically for mature professionals and career changers. Learn at your pace with flexible schedules and personalized support.',
          rows: 4,
        },
        buttonText: { label: 'First button', value: 'Explore Matured Programme' },
        button2Text: { label: 'Second button', value: 'View All Programs' },
        button2Path: { label: 'Second button opens', value: '/training/programs' },
        listTitle: { label: 'Above the courses, heading', value: 'Matured Professionals Program' },
        listText: {
          label: 'Above the courses, text',
          value: 'Designed specifically for mature professionals and career changers. Learn at your pace with flexible schedules and personalized support.',
          rows: 3,
        },
        whyTitle: { label: 'Reasons heading', value: 'Why Choose Our Matured Professionals Program?' },
        whyText: {
          label: 'Reasons text',
          value: 'Designed for mature professionals and career changers. Enjoy flexible learning, peer support, and personalized career guidance.',
          rows: 3,
        },
      },
      lists: {
        items: {
          one: 'reason',
          fields: { title: { label: 'Title' }, description: { label: 'Text', rows: 3 } },
          values: [
            { title: 'Flexible Schedule', description: 'Weekend and evening classes designed for working professionals' },
            { title: 'Peer Learning', description: 'Learn with professionals at similar career stages' },
            { title: 'Career Support', description: 'Resume building, interview prep, and job placement assistance' },
            { title: 'Recognized Certification', description: 'Industry-recognized certificates to boost your career' },
          ],
        },
      },
    },
  },
};
