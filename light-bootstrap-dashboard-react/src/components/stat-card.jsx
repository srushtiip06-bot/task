import React from 'react';

export function StatCard({ title, value, icon: Icon, trend, onClick, iconBgColor = 'hsl(210, 100%, 95%)', iconColor = 'hsl(210, 100%, 45%)' }) {
  // Check if dark theme is active
  const isDarkTheme = document.body.classList.contains('dark-theme');

  return (
    <div
      style={{
        backgroundColor: isDarkTheme ? '#2d2d2d' : 'hsl(210, 20%, 100%)',
        border: `1px solid ${isDarkTheme ? '#404040' : 'hsl(210, 15%, 88%)'}`,
        borderRadius: '8px',
        padding: '20px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'box-shadow 0.2s',
        color: isDarkTheme ? '#ffffff' : 'inherit'
      }}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (onClick) e.currentTarget.style.boxShadow = isDarkTheme
          ? '0px 4px 6px -1px rgba(0, 0, 0, 0.3), 0px 2px 4px -2px rgba(0, 0, 0, 0.2)'
          : '0px 4px 6px -1px hsl(210 15% 20% / 0.08), 0px 2px 4px -2px hsl(210 15% 20% / 0.06)';
      }}
      onMouseLeave={(e) => {
        if (onClick) e.currentTarget.style.boxShadow = 'none';
      }}
      data-testid={`card-stat-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{
          fontSize: '14px',
          fontWeight: '500',
          color: isDarkTheme ? '#cccccc' : 'hsl(210, 10%, 45%)',
          margin: 0
        }}>{title}</h3>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '8px',
          backgroundColor: iconBgColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Icon style={{ width: '20px', height: '20px', color: iconColor }} />
        </div>
      </div>
      <div>
        <div style={{
          fontSize: '30px',
          fontWeight: '700',
          color: isDarkTheme ? '#ffffff' : 'hsl(210, 20%, 15%)',
          marginBottom: '8px'
        }} data-testid={`text-${title.toLowerCase().replace(/\s+/g, '-')}-value`}>
          {value}
        </div>
        {trend && (
          <p style={{
            fontSize: '12px',
            color: trend.isPositive ? 'hsl(142, 76%, 36%)' : 'hsl(0, 84%, 60%)',
            margin: 0
          }}>
            {trend.isPositive ? '+' : ''}{trend.value} from last month
          </p>
        )}
      </div>
    </div>
  );
}
