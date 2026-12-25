import React from 'react';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTiktok, FaWhatsapp, FaXTwitter, FaYoutube } from 'react-icons/fa6';

const ICONS = [
  ['linkedin', 'LinkedIn', FaLinkedinIn], ['x', 'X (Twitter)', FaXTwitter], ['instagram', 'Instagram', FaInstagram],
  ['tiktok', 'TikTok', FaTiktok], ['facebook', 'Facebook', FaFacebookF], ['youtube', 'YouTube', FaYoutube], ['whatsapp', 'WhatsApp', FaWhatsapp],
];

/** One button for each social link that is filled in. */
const SocialLinks = ({ socials, linkClassName }) => ICONS.filter(([key]) => socials[key]).map(([key, label, Icon]) => (
  <a key={key} href={socials[key]} target="_blank" rel="noopener noreferrer" aria-label={label} className={linkClassName}>
    <Icon className="text-lg" aria-hidden="true" />
  </a>
));

export default SocialLinks;
