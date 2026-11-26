import React from 'react';
import Button from '../common/Button';

export const DashboardHeader = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction
}) => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: 'var(--spacing-4)',
        marginBottom: 'var(--spacing-6)',
        paddingBottom: 'var(--spacing-4)',
        borderBottom: '1px solid var(--color-border)'
      }}
    >
      <div>
        <h1
          style={{
            fontSize: 'var(--font-size-2xl)',
            fontWeight: 'var(--font-weight-extrabold)',
            color: 'var(--color-navy)',
            fontFamily: 'var(--font-family-heading)',
            letterSpacing: '-0.02em'
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              fontSize: 'var(--font-size-sm)',
              color: 'var(--color-text-secondary)',
              marginTop: '4px'
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: 'var(--spacing-3)', flexWrap: 'wrap' }}>
        {secondaryActionLabel && onSecondaryAction && (
          <Button
            variant="outline"
            size="sm"
            onClick={onSecondaryAction}
            style={{ borderRadius: 'var(--radius-md)' }}
          >
            {secondaryActionLabel}
          </Button>
        )}
        {actionLabel && onAction && (
          <Button
            variant="primary"
            size="sm"
            onClick={onAction}
            style={{ borderRadius: 'var(--radius-md)' }}
          >
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default DashboardHeader;
