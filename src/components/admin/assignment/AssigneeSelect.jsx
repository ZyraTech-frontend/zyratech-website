import React, { useEffect, useState } from 'react';
import assignmentService from '../../../services/assignmentService';

/** Drop-down of the admins who may be given this kind of record (loaded from the server). */
const AssigneeSelect = ({ kind, value, onChange, disabled = false, placeholder = 'Choose a person', allowClear = false, className = '' }) => {
  const [people, setPeople] = useState([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    assignmentService
      .getAssignees(kind)
      .then((list) => alive && setPeople(list))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [kind]);

  return (
    <select
      aria-label="Assign to"
      value={value || ''}
      disabled={disabled || failed}
      onChange={(e) => onChange(e.target.value)}
      className={`px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${className}`}
    >
      <option value="">{failed ? 'Could not load people' : placeholder}</option>
      {allowClear && <option value="__clear__">Nobody (clear assignment)</option>}
      {people.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
          {p.department ? ` - ${p.department}` : ''}
        </option>
      ))}
    </select>
  );
};

export default AssigneeSelect;
