import React from 'react';
import UserAvatar from '../common/UserAvatar';

/** Who a record is assigned to: small profile picture and name, or "Unassigned". */
const AssignedTo = ({ name, avatar, size = 22 }) => {
  if (!name) return <span className="text-xs text-gray-400 italic">Unassigned</span>;
  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <UserAvatar user={{ name, avatar }} size={size} />
      <span className="text-sm text-gray-800 truncate">{name}</span>
    </span>
  );
};

export default AssignedTo;
