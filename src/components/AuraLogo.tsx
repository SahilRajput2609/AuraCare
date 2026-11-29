import React from 'react';

export const AuraLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="18" fill="#7C3AED" />
    <circle cx="32" cy="32" r="20" fill="#FFFFFF" fillOpacity="0.16" />
    <circle cx="32" cy="32" r="14" fill="#FFFFFF" fillOpacity="0.18" />
    <path
      d="M32 16C28 22.8 22 27.2 22 34.4C22 40.2 26.4 45 32 45C37.6 45 42 40.2 42 34.4C42 27.2 36 22.8 32 16Z"
      fill="#FFFFFF"
    />
    <path
      d="M32 27C30.2 30 28 32 28 34.8C28 37.1 29.8 39 32 39C34.2 39 36 37.1 36 34.8C36 32 33.8 30 32 27Z"
      fill="#7C3AED"
    />
  </svg>
);
