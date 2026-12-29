import React from 'react';

interface FlagBadgeProps {
  iso2: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<FlagBadgeProps['size']>, string> = {
  xs: 'w-4 h-3',
  sm: 'w-5 h-3.5',
  md: 'w-7 h-5',
  lg: 'w-10 h-7',
  xl: 'w-14 h-10',
};

export const FlagBadge: React.FC<FlagBadgeProps> = ({ iso2, size = 'md', className = '' }) => {
  const code = iso2.toLowerCase();
  return (
    <span
      className={`fi fi-${code} ${SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
      title={code.toUpperCase()}
    />
  );
};
