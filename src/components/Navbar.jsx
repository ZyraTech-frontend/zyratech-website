import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import useSiteDetails from '../hooks/useSiteDetails';
import { BUILT_IN_LOGO, BUILT_IN_MENU_PICTURE } from '../utils/siteDetails';

const opensLinks = (item) => item.type === 'list' || item.type === 'panel';

/** A page on this website, or another site in a new tab. */
const MenuLink = ({ to, className, activeClassName = '', children, ...rest }) => (
  /^https:/i.test(to)
    ? <a href={to} target="_blank" rel="noopener noreferrer" className={className} {...rest}>{children}</a>
    : <NavLink to={to || '/'} className={({ isActive }) => `${className} ${isActive ? activeClassName : ''}`} {...rest}>{children}</NavLink>
);

/** The menu itself. Settings shows the same one as a preview while it is being edited (C-112). */
export const NavbarView = ({ site, className = 'sticky top-0 z-50', onFit }) => {
  const items = site.menu.filter((m) => !m.hidden);
  const [isOpen, setIsOpen] = useState(false); // phone menu
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null); // opened by a click: stays until the next one
  const [phoneItem, setPhoneItem] = useState(null);
  const navRef = useRef(null);
  const barRef = useRef(null);
  const rowRef = useRef(null);
  const [tooWide, setTooWide] = useState(false); // the names don't fit on one line: use the phone menu
  const shown = pinned ?? hovered;

  useLayoutEffect(() => {
    const row = rowRef.current;
    const measure = () => {
      const bar = barRef.current;
      const over = row.offsetWidth > bar.clientWidth - bar.firstElementChild.offsetWidth - 16;
      setTooWide(over);
      onFit?.(!over);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const watch = new ResizeObserver(measure);
    watch.observe(row);
    watch.observe(barRef.current);
    return () => watch.disconnect();
  }, [onFit]);

  const closeAll = () => { setHovered(null); setPinned(null); setPhoneItem(null); setIsOpen(false); };

  useEffect(() => {
    if (pinned === null) return undefined;
    const close = () => { setPinned(null); setHovered(null); };
    const onClick = (e) => { if (!navRef.current?.contains(e.target)) close(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey); };
  }, [pinned]);

  const panel = (item) => (
    <div className="absolute top-full left-0 right-0 pt-2 z-50 flex justify-center animate-fadeIn">
      <div className="bg-white shadow-2xl rounded-xl border border-gray-100 p-6 flex gap-6 w-full max-w-[1100px]">
        <img decoding="async" src={item.imageUrl || BUILT_IN_MENU_PICTURE} alt="" loading="lazy" className="w-64 h-44 shrink-0 object-cover rounded-md" />
        <div className="flex-1 min-w-0 self-center">
          <p className="text-2xl font-bold text-[#004fa2] mb-4 break-words">{item.heading}</p>
          <ul className="space-y-4">
            {item.links.map((link, n) => (
              <li key={n}><MenuLink to={link.path} onClick={closeAll} className="text-gray-800 hover:text-[#004fa2] text-lg font-medium">{link.label}</MenuLink></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
  const list = (item) => (
    <div className="absolute left-0 pt-2 w-56 z-50">
      <div className="bg-white shadow-lg rounded-lg border border-gray-100 py-2">
        {item.links.map((link, n) => (
          <MenuLink key={n} to={link.path} onClick={closeAll} className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:text-[#004fa2] transition-colors">{link.label}</MenuLink>
        ))}
      </div>
    </div>
  );

  const desktopItem = (item, i) => {
    if (opensLinks(item)) {
      const open = shown === i;
      return (
        <div key={i} className={item.type === 'panel' ? '' : 'relative'} onMouseEnter={() => { setHovered(i); if (pinned !== null && pinned !== i) setPinned(null); }} onMouseLeave={() => setHovered(null)}>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => { setPinned(pinned === i ? null : i); if (pinned === i) setHovered(null); }}
            className={`px-2 xl:px-3 py-2 text-[15px] xl:text-base font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${open ? 'text-[#004fa2]' : 'text-gray-700 hover:text-[#004fa2]'}`}
          >
            {item.label}
            <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (item.type === 'panel' ? panel(item) : list(item))}
        </div>
      );
    }
    if (item.type === 'button') {
      return <MenuLink key={i} to={item.path} className="bg-[#004fa2] text-white font-semibold px-4 xl:px-5 py-2.5 text-[15px] xl:text-base rounded-lg hover:bg-[#003d7a] transition-all duration-300 shadow-md hover:shadow-lg ml-2 whitespace-nowrap">{item.label}</MenuLink>;
    }
    return <MenuLink key={i} to={item.path} className="text-gray-700 hover:text-[#004fa2] px-2 xl:px-3 py-2 text-[15px] xl:text-base font-medium transition-colors whitespace-nowrap" activeClassName="text-[#004fa2] font-semibold">{item.label}</MenuLink>;
  };

  const phoneRow = (item, i) => {
    if (opensLinks(item)) {
      const open = phoneItem === i;
      return (
        <div key={i}>
          <button type="button" aria-expanded={open} onClick={() => setPhoneItem(open ? null : i)} className="w-full flex items-center justify-between px-3 py-2 text-base font-medium text-gray-700 hover:text-[#004fa2] hover:bg-gray-50 transition-colors">
            <span>{item.label}</span>
            <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <div className="space-y-1 p-2 bg-gray-50 rounded-lg mx-2">
              {item.type === 'panel' && <p className="px-3 py-1 text-[#004fa2] font-bold text-sm">{item.heading}</p>}
              {item.links.map((link, n) => (
                <MenuLink key={n} to={link.path} onClick={closeAll} className="block px-3 py-2 text-sm font-medium rounded text-gray-600 hover:text-[#004fa2] hover:bg-blue-50 transition-colors" activeClassName="text-[#004fa2] bg-blue-50">{link.label}</MenuLink>
              ))}
            </div>
          )}
        </div>
      );
    }
    if (item.type === 'button') {
      return <MenuLink key={i} to={item.path} onClick={closeAll} className="block px-3 py-3 text-base font-semibold bg-[#004fa2] text-white rounded-lg text-center mt-4">{item.label}</MenuLink>;
    }
    return <MenuLink key={i} to={item.path} onClick={closeAll} className="block px-3 py-2 text-base font-medium text-gray-700 hover:text-[#004fa2] hover:bg-gray-50 transition-colors" activeClassName="text-[#004fa2] bg-blue-50 font-semibold">{item.label}</MenuLink>;
  };

  return (
    <nav ref={navRef} aria-label="Main" className={`bg-white/95 backdrop-blur-md shadow-md ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={barRef} className="relative flex items-center h-16 lg:h-28 justify-between">
          <Link to="/" className="flex shrink-0 items-center mr-4 hover:opacity-80 transition-opacity">
            <img decoding="async" src={site.logoUrl || BUILT_IN_LOGO} alt={`${site.siteName} Logo`} width="112" height="112" loading="eager" fetchPriority="high" className="h-20 md:h-24 lg:h-28 w-auto object-contain" />
          </Link>
          {/* When it is too wide the row stays, unseen, so it can be measured again */}
          <div className={tooWide ? 'invisible absolute inset-0 overflow-hidden' : 'ml-auto'}>
            <div ref={rowRef} className="relative hidden lg:flex w-max items-center xl:gap-4">{items.map(desktopItem)}</div>
          </div>
          <button type="button" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-label="Toggle mobile menu" className={`${tooWide ? '' : 'lg:hidden'} p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100`}>
            {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {isOpen && <div className={`${tooWide ? '' : 'lg:hidden'} bg-white border-t shadow-lg px-2 sm:px-3 pt-2 pb-3 space-y-1`}>{items.map(phoneRow)}</div>}
    </nav>
  );
};

const Navbar = () => <NavbarView site={useSiteDetails()} />;

export default Navbar;
