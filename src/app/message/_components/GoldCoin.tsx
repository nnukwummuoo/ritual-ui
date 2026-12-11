import React from "react";

export default function GoldCoin({ size = 24, className = "" }: { size?: number; className?: string }) {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gc1${id}`} x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF3B0" />
          <stop offset="0.45" stopColor="#FFC83D" />
          <stop offset="1" stopColor="#D98A00" />
        </linearGradient>
        <linearGradient id={`gc2${id}`} x1="52" y1="56" x2="12" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#F5A300" />
          <stop offset="1" stopColor="#FFE08A" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill={`url(#gc1${id})`} stroke="#B86E00" strokeWidth="2" />
      <circle cx="32" cy="32" r="22.5" fill={`url(#gc2${id})`} stroke="#FFE08A" strokeWidth="1.5" />
      <path
        d="M32 16l4.4 9.2 10.1 1.4-7.3 7.1 1.8 10L32 38.9 23 43.7l1.8-10-7.3-7.1 10.1-1.4z"
        fill="#B86E00"
        opacity="0.9"
      />
      <path d="M17 22a20 20 0 0 1 14-9" stroke="#fff" strokeOpacity="0.65" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}