import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { MapPin } from 'lucide-react';
import { AuthButton, AuthShell, TextButton } from './AuthKit';
import LocationHelp, { LOCATION_NOTICE } from './LocationHelp';
import DelayedSkeleton from '../../states/DelayedSkeleton';
import { ensureLocation, hasLocation } from '../../../services/clientLocation';
import { useAuth } from '../../../hooks/useAuth';
import { logoutUser } from '../../../store/slices/authSlice';

/**
 * No location, no dashboard (C-120), also after a page refresh.
 * The API decides whether it is required (user.locationRequired); its emergency switch opens this gate too.
 */
const LocationGate = ({ children }) => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const required = user?.locationRequired === true;
  const [ready, setReady] = useState(hasLocation);
  const [reason, setReason] = useState(null);
  const [checking, setChecking] = useState(false);

  const check = useCallback(async () => {
    setChecking(true);
    try {
      await ensureLocation();
      setReady(true);
    } catch (e) {
      setReason(e.code || 'unavailable');
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => { if (required && !ready) check(); }, [required, ready, check]);

  if (!required || ready) return children;
  const screen = (
    <AuthShell title="Share your location to continue" subtitle={LOCATION_NOTICE} icon={MapPin}>
      <div className="space-y-5">
        {reason && !checking && <LocationHelp reason={reason} />}
        <AuthButton type="button" onClick={check} loading={checking} loadingText="Checking your location…">Try again</AuthButton>
        <div className="text-center"><TextButton onClick={() => dispatch(logoutUser())}>Sign out</TextButton></div>
      </div>
    </AuthShell>
  );
  // A quick answer (already allowed) never flashes this screen
  return reason ? screen : <DelayedSkeleton minHeight="min-h-screen">{screen}</DelayedSkeleton>;
};

export default LocationGate;
