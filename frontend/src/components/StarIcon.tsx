interface StarIconProps {
  color?: 'gold' | 'blue';
  size?: number;
  className?: string;
}

export function StarIcon({ color = 'gold', size = 48, className = '' }: StarIconProps) {
  const fillColor = color === 'gold' ? '#FFD700' : '#4FC3F7';
  
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      className={`${className} ${color === 'gold' ? 'star-gold' : 'star-blue'}`}
    >
      <defs>
        <filter id={`glow-${color}`}>
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <polygon 
        points="50,5 61,40 97,40 68,62 79,97 50,75 21,97 32,62 3,40 39,40" 
        fill={fillColor}
        filter={`url(#glow-${color})`}
      />
    </svg>
  );
}
