import React from 'react';
import { Status } from '../types';
import { STATUS_CONFIG } from '../constants';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG[Status.PENDING];

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${config.bg} ${config.color} ${config.border} ${className}`}>
      {config.icon}
      <span>{status}</span>
    </div>
  );
};