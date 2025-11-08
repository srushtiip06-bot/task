import React from 'react';
import { ArrowRight } from 'lucide-react';

export function ModuleCard({
  title,
  description,
  icon: Icon,
  stats,
  actionLabel = "View Details",
  onAction,
  alerts,
  iconBgColor = 'hsl(210, 100%, 95%)',
  iconColor = 'hsl(210, 100%, 45%)'
}) {
  // Check if dark theme is active
  const isDarkTheme = document.body.classList.contains('dark-theme');

  return (
    <div style={{
      backgroundColor: isDarkTheme ? '#2d2d2d' : 'hsl(210, 20%, 100%)',
      border: `1px solid ${isDarkTheme ? '#404040' : 'hsl(210, 15%, 88%)'}`,
      borderRadius: '8px',
      position: 'relative',
      transition: 'box-shadow 0.2s',
      color: isDarkTheme ? '#ffffff' : 'inherit'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = isDarkTheme
        ? '0px 4px 6px -1px rgba(0, 0, 0, 0.3), 0px 2px 4px -2px rgba(0, 0, 0, 0.2)'
        : '0px 4px 6px -1px hsl(210 15% 20% / 0.08), 0px 2px 4px -2px hsl(210 15% 20% / 0.06)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = 'none';
    }}>
      {/* Alert Badge - Top Right */}
      {alerts > 0 && (
        <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              backgroundColor: 'hsl(0, 84%, 60%)',
              padding: '4px 8px',
              fontSize: '12px',
              fontWeight: '600',
              color: 'hsl(0, 15%, 98%)',
              minWidth: '24px'
            }}
            data-testid={`badge-alerts-${title.toLowerCase()}`}
          >
            {alerts}
          </span>
        </div>
      )}

      {/* Header */}
      <div style={{ padding: '24px 24px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            backgroundColor: iconBgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Icon style={{ width: '20px', height: '20px', color: iconColor }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '600',
              color: isDarkTheme ? '#ffffff' : 'hsl(210, 20%, 15%)',
              margin: 0
            }}>{title}</h3>
            <p style={{
              fontSize: '14px',
              color: isDarkTheme ? '#cccccc' : 'hsl(210, 10%, 45%)',
              marginTop: '4px',
              marginBottom: 0
            }}>{description}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && stats.length > 0 && (
        <div style={{ padding: '0 24px 16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {stats.map((stat, index) => (
              <div key={index}>
                <p style={{
                  fontSize: '12px',
                  color: isDarkTheme ? '#cccccc' : 'hsl(210, 10%, 45%)',
                  marginBottom: '4px',
                  margin: 0
                }}>{stat.label}</p>
                <p style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: isDarkTheme ? '#ffffff' : 'hsl(210, 20%, 15%)',
                  margin: 0
                }} data-testid={`text-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Button */}
      <div style={{ padding: '0 24px 24px' }}>
        <button
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 16px 10px',
            fontSize: '14px',
            fontWeight: '500',
            color: isDarkTheme ? '#ffffff' : 'hsl(210, 20%, 15%)',
            backgroundColor: 'transparent',
            border: 'none',
            borderTop: `1px solid ${isDarkTheme ? '#404040' : 'hsl(210, 15%, 88%)'}`,
            borderRadius: '0',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
          onClick={onAction}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isDarkTheme ? '#404040' : 'hsl(210, 18%, 94%)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          data-testid={`button-${title.toLowerCase()}-action`}
        >
          <span>{actionLabel}</span>
          <ArrowRight style={{
            width: '16px',
            height: '16px',
            color: isDarkTheme ? '#ffffff' : 'inherit'
          }} />
        </button>
      </div>
    </div>
  );
}
