import React from 'react';

export const StatCard = ({ title, value, change, icon, trend = 'neutral', onClick }) => {
  return (
    <div
      className="card card-hover-lift"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === 'Enter' || event.key === ' ')) onClick();
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--spacing-5)',
        cursor: onClick ? 'pointer' : 'default',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F9FBFE 100%)'
      }}
    >
      <div>
        <div
          style={{
            fontSize: '11px',
            fontFamily: 'var(--font-family-heading)',
            fontWeight: 'var(--font-weight-bold)',
            color: 'var(--color-text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em'
          }}
        >
          {title}
        </div>

        <div
          style={{
            fontSize: 'var(--font-size-3xl)',
            fontFamily: 'var(--font-family-heading)',
            fontWeight: 'var(--font-weight-extrabold)',
            color: 'var(--color-navy)',
            marginTop: 'var(--spacing-1)',
            lineHeight: 1.1
          }}
        >
          {value}
        </div>

        {change && (
          <div
            style={{
              fontSize: 'var(--font-size-xs)',
              marginTop: 'var(--spacing-2)',
              fontWeight: 'var(--font-weight-medium)',
              color:
                trend === 'positive'
                  ? 'var(--color-success)'
                  : trend === 'negative'
                  ? 'var(--color-danger)'
                  : 'var(--color-text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {trend === 'positive' && <span>▲</span>}
            {trend === 'negative' && <span>▼</span>}
            {change}
          </div>
        )}
      </div>

      {icon && (
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, #F0F6FF 0%, #E0FAFC 100%)',
            border: '1px solid var(--color-primary-100)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            boxShadow: 'var(--shadow-xs)'
          }}
        >
          {icon}
        </div>
      )}
    </div>
  );
};

export default StatCard;
