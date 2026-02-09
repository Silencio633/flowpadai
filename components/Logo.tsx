
import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 40, className = "" }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="100" height="100" rx="24" fill="#18181b" />
      <path 
        d="M35 25V75M35 35C45 35 55 25 65 25V45C55 45 45 55 35 55M35 60C45 60 55 50 65 50V70C55 70 45 80 35 80" 
        stroke="url(#logo-gradient)" 
        strokeWidth="6" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      <circle cx="70" cy="30" r="5" fill="#f4f4f5" className="animate-pulse" />
      <defs>
        <linearGradient id="logo-gradient" x1="35" y1="25" x2="65" y2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a1a1aa" />
          <stop offset="1" stopColor="#f4f4f5" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default Logo;
