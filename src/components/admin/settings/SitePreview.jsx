/** The website's real menu and footer with the details as typed (C-111, C-112). */
import React from 'react';
import { FooterView } from '../../Footer';
import { NavbarView } from '../../Navbar';
import PagePreview from './PagePreview';

const SitePreview = ({ site, onMenuFit }) => (
  <PagePreview>
    <NavbarView site={site} className="relative z-10" onFit={onMenuFit} />
    <FooterView site={site} />
  </PagePreview>
);

export default SitePreview;
