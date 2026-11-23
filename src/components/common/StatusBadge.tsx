import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toUpperCase();

  let badgeStyle = 'bg-gray-100 text-gray-700 border-gray-300';

  if (['APPROVED', 'ACTIVE', 'PRESENT', 'CREATE'].includes(normalized)) {
    badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (['PENDING', 'HALF-DAY', 'UPDATE'].includes(normalized)) {
    badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (['REJECTED', 'INACTIVE', 'ABSENT', 'DELETE'].includes(normalized)) {
    badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
