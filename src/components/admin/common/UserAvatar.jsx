import React, { useState } from 'react';
import { normalizeAvatarUrl } from '../../../utils/avatar';

// No name (for example "nobody recorded") -> an empty grey circle, never a "?".
const initialsOf = (name) =>
  String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

/**
 * Small round profile picture. Falls back to the person's initials when there is no picture
 * or it fails to load. Used wherever we show "who did this" (Activity panel, logs).
 *   <UserAvatar user={{ name: 'Yaw Test', avatar: '...' }} size={28} />
 */
const UserAvatar = ({ user, size = 28, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const url = normalizeAvatarUrl(user?.avatar);
  const style = { width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.4)) };

  if (url && !failed) {
    return (
      <img
        src={url}
        alt={user?.name ? `${user.name}'s profile picture` : 'Profile picture'}
        style={style}
        className={`rounded-full object-cover flex-shrink-0 ${className}`}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={style}
      className={`rounded-full bg-gray-200 text-gray-700 font-semibold inline-flex items-center justify-center flex-shrink-0 ${className}`}
    >
      {initialsOf(user?.name)}
    </span>
  );
};

export default UserAvatar;
