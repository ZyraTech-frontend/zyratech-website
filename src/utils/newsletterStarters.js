/**
 * Ready-made newsletter templates (C-146). Only the shape is given: every fact is a part in [square brackets] that the
 * team fills in, and a newsletter can't be sent while one is left.
 */
const SIGN_OFF = 'Kind regards,\nThe Zyra Tech Hub Team';

export const STARTERS = [
  {
    id: 'starter-monthly', title: 'Monthly update', about: 'News and what comes next',
    subject: '[Add month] news from Zyra Tech Hub',
    body: `Hello,\n\n[Write one or two sentences to open the newsletter.]\n\n## What's new\n\n- [Add a first update]\n- [Add a second update]\n\n## Coming up\n\n- [Add an event or a date]\n\n[Write one line that tells people what to do next.]\n\n${SIGN_OFF}`,
  },
  {
    id: 'starter-course', title: 'New course', about: 'Announce a course people can apply for',
    subject: 'New course: [Add course name]',
    body: `Hello,\n\nApplications are open for [Add course name].\n\n## What you will learn\n\n- [Add a first topic]\n- [Add a second topic]\n- [Add a third topic]\n\n## The details\n\n- Starts: [Add start date]\n- Apply by: [Add deadline]\n- How you learn: [Add online, onsite or hybrid]\n\nApply here: [Add the link to the course page]\n\n${SIGN_OFF}`,
  },
  {
    id: 'starter-event', title: 'Event invitation', about: 'Invite people to an event',
    subject: "You're invited: [Add event name]",
    body: `Hello,\n\nWe would like to invite you to [Add event name].\n\n[Write one or two sentences about the event and who it is for.]\n\n## When and where\n\n- Date: [Add date]\n- Time: [Add time]\n- Place: [Add place or online link]\n\nTell us you are coming: [Add how to register]\n\n${SIGN_OFF}`,
  },
  {
    id: 'starter-internship', title: 'Internship openings', about: 'Share open internship places',
    subject: 'Internships at Zyra Tech Hub: [Add intake]',
    body: `Hello,\n\nWe are looking for interns for [Add intake].\n\n## Open places\n\n- [Add a first role]\n- [Add a second role]\n\n## Who can apply\n\n[Write who the internship is for.]\n\nApply by [Add deadline]: [Add the link to the page]\n\n${SIGN_OFF}`,
  },
];

/** The parts still to fill in, each once. */
export const partsLeft = (...texts) => [...new Set(texts.join('\n').match(/\[(?:Add|Write) [^\]\n]*\]/g) || [])];
