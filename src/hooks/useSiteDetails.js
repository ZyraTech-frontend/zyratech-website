import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSettings } from '../store/slices/settingsSlice';
import { mergeSite, readSavedSite } from '../utils/siteDetails';

/** Name, logo, contact details, social links and footer, as a super admin saved them (C-111). */
const useSiteDetails = () => {
  const dispatch = useDispatch();
  const loaded = useSelector((state) => state.settings?.values?.site);
  const [remembered] = useState(readSavedSite);
  useEffect(() => { dispatch(fetchSettings()); }, [dispatch]);
  return useMemo(() => mergeSite(loaded || remembered), [loaded, remembered]);
};

export default useSiteDetails;
