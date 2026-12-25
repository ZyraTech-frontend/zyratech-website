import React from 'react';
import { Link } from 'react-router-dom';
import useSiteDetails from '../hooks/useSiteDetails';
import { BUILT_IN_LOGO, telLink } from '../utils/siteDetails';
import SocialLinks from './common/SocialLinks';

const LINK = 'text-sm text-gray-300 hover:text-white transition-colors break-words';

/** The footer itself. Settings shows the same one as a preview while it is being edited (C-111). */
export const FooterView = ({ site }) => {
  const half = Math.ceil(site.footer.length / 2);
  const columns = [site.footer.slice(0, half), site.footer.slice(half)].filter((c) => c.length > 0);

  return (
    <footer className="bg-black text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-4">
              <img decoding="async" src={site.logoUrl || BUILT_IN_LOGO} alt={`${site.siteName} Logo`} width="160" height="160" loading="lazy" className="h-28 md:h-32 w-auto max-w-full object-contain" />
            </div>
            <p className="text-sm text-gray-300 leading-relaxed break-words">{site.tagline}</p>
          </div>

          {columns.map((groups, i) => (
            <div key={i} className="space-y-4 min-w-0">
              {groups.map((group, g) => (
                <div key={g}>
                  <h4 className="text-sm font-semibold text-white mb-3 break-words">{group.title}</h4>
                  <ul className="space-y-1.5">
                    {group.links.map((l, n) => (
                      <li key={n}>
                        {/^https:/i.test(l.path)
                          ? <a href={l.path} target="_blank" rel="noopener noreferrer" className={LINK}>{l.label}</a>
                          : <Link to={l.path || '/'} className={LINK}>{l.label}</Link>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}

          <div className="col-span-2 md:col-span-1 min-w-0">
            <h4 className="text-sm font-semibold text-white mb-3">Contact Us</h4>
            <div className="space-y-1.5 mb-3 text-sm text-gray-300 break-words">
              <p><span className="font-semibold text-white">Address:</span> {site.address}</p>
              <p><span className="font-semibold text-white">Email:</span> <a href={`mailto:${site.email}`} className="hover:text-white transition-colors">{site.email}</a></p>
              <p><span className="font-semibold text-white">Phone:</span> <a href={telLink(site.phone)} className="hover:text-white transition-colors">{site.phone}</a></p>
              {site.hoursWeekday && <p><span className="font-semibold text-white">Weekdays:</span> {site.hoursWeekday}</p>}
              {site.hoursWeekend && <p><span className="font-semibold text-white">Weekends:</span> {site.hoursWeekend}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <SocialLinks socials={site.socials} linkClassName="w-10 h-10 bg-[#004fa2] rounded-lg flex items-center justify-center hover:bg-white hover:text-[#004fa2] transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-lg" />
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-gray-800 text-center">
          <p className="text-sm text-gray-400">© {new Date().getFullYear()} {site.siteName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

const Footer = () => <FooterView site={useSiteDetails()} />;

export default Footer;
