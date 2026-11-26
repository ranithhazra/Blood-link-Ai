import React from 'react';
import { formatBloodGroup } from '../../utils/formatters';

export const BloodGroupBadge = ({ bloodGroup, size = 'md', className = '' }) => {
  const isLarge = size === 'lg';
  const isSmall = size === 'sm';

  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-family-heading)',
    fontWeight: 'var(--font-weight-extrabold)',
    background: 'linear-gradient(135deg, #F0F6FF 0%, #E0FAFC 100%)',
    color: 'var(--color-navy)',
    border: '1.5px solid var(--color-primary-200)',
    borderRadius: isLarge ? 'var(--radius-xl)' : isSmall ? 'var(--radius-sm)' : 'var(--radius-md)',
    width: isLarge ? '62px' : isSmall ? '32px' : '46px',
    height: isLarge ? '62px' : isSmall ? '32px' : '46px',
    fontSize: isLarge ? 'var(--font-size-2xl)' : isSmall ? 'var(--font-size-xs)' : 'var(--font-size-base)',
    boxShadow: isLarge ? 'var(--shadow-md)' : 'var(--shadow-xs)',
    letterSpacing: '-0.02em',
    flexShrink: 0
  };

  return (
    <div style={badgeStyle} className={className}>
      {formatBloodGroup(bloodGroup)}
    </div>
  );
};

export default BloodGroupBadge;
