import React from 'react';
import useSiteDetails from '../../hooks/useSiteDetails';
import { BUILT_IN_LOGO } from '../../utils/siteDetails';

/** The logo a super admin chose in Settings (C-111). Pass named when nothing beside it says the name. */
const SiteLogo = ({ named, ...rest }) => {
  const site = useSiteDetails();
  return <img src={site.logoUrl || BUILT_IN_LOGO} alt={named ? site.siteName : ''} {...rest} />;
};

export default SiteLogo;
