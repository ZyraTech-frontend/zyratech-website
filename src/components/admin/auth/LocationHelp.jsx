import React from 'react';
import { AuthAlert } from './AuthKit';

/** Approved by DIDY 2026-12-25 (C-120) */
export const LOCATION_NOTICE = 'We record your location, device and network when you sign in, sign out and make changes, to keep the dashboard secure. Your browser will ask you to allow it.';

const STEPS = {
  denied: 'Location is blocked for this site. Select the icon beside the web address, set Location to Allow, then try again.',
  unavailable: "Your device couldn't find its location. Turn on location in the device settings, turn on Wi-Fi if you can, then try again.",
  unanswered: 'Your browser asked for your location but got no answer. Try again and choose Allow.',
  unsupported: "This browser can't share a location. Use an up-to-date Chrome, Edge, Safari or Firefox.",
};

/** What to do when the location couldn't be read. */
const LocationHelp = ({ reason }) => (STEPS[reason] ? <AuthAlert>{STEPS[reason]}</AuthAlert> : null);

export default LocationHelp;
