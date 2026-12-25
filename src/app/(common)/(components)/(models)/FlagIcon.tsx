import React from 'react';

interface FlagIconProps {
  countryCode: string;
  className?: string;
  size?: number;
}

export function FlagIcon({ countryCode, className = "", size = 20 }: FlagIconProps) {
  const flags: Record<string, React.JSX.Element> = {
    // Major Countries
    US: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#B22234"/>
        <rect width="24" height="1.38" y="1.38" fill="white"/>
        <rect width="24" height="1.38" y="4.15" fill="white"/>
        <rect width="24" height="1.38" y="6.92" fill="white"/>
        <rect width="24" height="1.38" y="9.69" fill="white"/>
        <rect width="24" height="1.38" y="12.46" fill="white"/>
        <rect width="24" height="1.38" y="15.23" fill="white"/>
        <rect width="9.6" height="9.69" fill="#3C3B6E"/>
      </svg>
    ),
    IN: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="6" fill="#FF9933"/>
        <rect width="24" height="6" y="6" fill="white"/>
        <rect width="24" height="6" y="12" fill="#138808"/>
        <circle cx="12" cy="9" r="2" fill="none" stroke="#000080" strokeWidth="0.3"/>
        <circle cx="12" cy="9" r="0.5" fill="#000080"/>
      </svg>
    ),
    GB: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#012169"/>
        <path d="M0,0 L24,18 M24,0 L0,18" stroke="white" strokeWidth="2"/>
        <path d="M0,0 L24,18 M24,0 L0,18" stroke="#C8102E" strokeWidth="1.2"/>
        <rect width="24" height="3" y="7.5" fill="white"/>
        <rect width="3" height="18" x="10.5" fill="white"/>
        <rect width="24" height="1.8" y="8.1" fill="#C8102E"/>
        <rect width="1.8" height="18" x="11.1" fill="#C8102E"/>
      </svg>
    ),
    CA: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="8" height="18" fill="#FF0000"/>
        <rect width="8" height="18" x="8" fill="white"/>
        <rect width="8" height="18" x="16" fill="#FF0000"/>
        <path d="M12,5 L13,7 L15,7 L13.5,8.5 L14,10.5 L12,9.5 L10,10.5 L10.5,8.5 L9,7 L11,7 Z" fill="#FF0000"/>
      </svg>
    ),
    DE: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="6" fill="#000000"/>
        <rect width="24" height="6" y="6" fill="#DD0000"/>
        <rect width="24" height="6" y="12" fill="#FFCE00"/>
      </svg>
    ),
    FR: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="8" height="18" fill="#002395"/>
        <rect width="8" height="18" x="8" fill="white"/>
        <rect width="8" height="18" x="16" fill="#ED2939"/>
      </svg>
    ),
    JP: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="white"/>
        <circle cx="12" cy="9" r="4.5" fill="#BC002D"/>
      </svg>
    ),
    CN: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#DE2910"/>
        <polygon points="4,3 5,5 7,4 6,6 8,6 6,7 7,9 5,8 4,10 3,8 1,9 2,7 0,6 2,6 1,4 3,5" fill="#FFDE00"/>
        <polygon points="10,2 10.5,3 11.5,2.5 11,3.5 12,3.5 11,4 11.5,5 10.5,4.5 10,5.5 9.5,4.5 8.5,5 9,4 8,3.5 9,3.5 8.5,2.5 9.5,3" fill="#FFDE00"/>
        <polygon points="12,5 12.5,6 13.5,5.5 13,6.5 14,6.5 13,7 13.5,8 12.5,7.5 12,8.5 11.5,7.5 10.5,8 11,7 10,6.5 11,6.5 10.5,5.5 11.5,6" fill="#FFDE00"/>
        <polygon points="11,8 11.5,9 12.5,8.5 12,9.5 13,9.5 12,10 12.5,11 11.5,10.5 11,11.5 10.5,10.5 9.5,11 10,10 9,9.5 10,9.5 9.5,8.5 10.5,9" fill="#FFDE00"/>
        <polygon points="8,7 8.5,8 9.5,7.5 9,8.5 10,8.5 9,9 9.5,10 8.5,9.5 8,10.5 7.5,9.5 6.5,10 7,9 6,8.5 7,8.5 6.5,7.5 7.5,8" fill="#FFDE00"/>
      </svg>
    ),
    AU: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#012169"/>
        <rect width="12" height="9" fill="#012169"/>
        <path d="M0,0 L12,9 M12,0 L0,9" stroke="white" strokeWidth="1"/>
        <path d="M0,0 L12,9 M12,0 L0,9" stroke="#C8102E" strokeWidth="0.6"/>
        <rect width="12" height="1.5" y="3.75" fill="white"/>
        <rect width="1.5" height="9" x="5.25" fill="white"/>
        <rect width="12" height="0.9" y="4.05" fill="#C8102E"/>
        <rect width="0.9" height="9" x="5.55" fill="#C8102E"/>
        <polygon points="18,4 18.5,5.5 20,5 19,6.5 20.5,7 19,7.5 20,9 18.5,8.5 18,10 17.5,8.5 16,9 17,7.5 15.5,7 17,6.5 16,5 17.5,5.5" fill="white"/>
        <polygon points="16,12 16.3,12.8 17.2,12.5 16.8,13.3 17.5,13.5 16.8,13.8 17.2,14.5 16.3,14.2 16,15 15.7,14.2 14.8,14.5 15.2,13.8 14.5,13.5 15.2,13.3 14.8,12.5 15.7,12.8" fill="white"/>
        <polygon points="20,11 20.3,11.8 21.2,11.5 20.8,12.3 21.5,12.5 20.8,12.8 21.2,13.5 20.3,13.2 20,14 19.7,13.2 18.8,13.5 19.2,12.8 18.5,12.5 19.2,12.3 18.8,11.5 19.7,11.8" fill="white"/>
        <polygon points="22,8 22.2,8.6 22.8,8.4 22.6,9 23,9.1 22.6,9.3 22.8,9.9 22.2,9.7 22,10.3 21.8,9.7 21.2,9.9 21.4,9.3 21,9.1 21.4,9 21.2,8.4 21.8,8.6" fill="white"/>
        <polygon points="20,14 20.2,14.6 20.8,14.4 20.6,15 21,15.1 20.6,15.3 20.8,15.9 20.2,15.7 20,16.3 19.8,15.7 19.2,15.9 19.4,15.3 19,15.1 19.4,15 19.2,14.4 19.8,14.6" fill="white"/>
      </svg>
    ),
    BR: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#009639"/>
        <polygon points="12,2 20,9 12,16 4,9" fill="#FEDF00"/>
        <circle cx="12" cy="9" r="3.5" fill="#002776"/>
        <path d="M9,9 Q12,7 15,9" stroke="white" strokeWidth="0.5" fill="none"/>
      </svg>
    ),
    RU: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="6" fill="white"/>
        <rect width="24" height="6" y="6" fill="#0033A0"/>
        <rect width="24" height="6" y="12" fill="#DA020E"/>
      </svg>
    ),
    IT: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="8" height="18" fill="#009246"/>
        <rect width="8" height="18" x="8" fill="white"/>
        <rect width="8" height="18" x="16" fill="#CE2B37"/>
      </svg>
    ),
    ES: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#AA151B"/>
        <rect width="24" height="9" y="4.5" fill="#F1BF00"/>
      </svg>
    ),
    // European Countries
    NL: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="6" fill="#AE1C28"/>
        <rect width="24" height="6" y="6" fill="white"/>
        <rect width="24" height="6" y="12" fill="#21468B"/>
      </svg>
    ),
    SE: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#006AA7"/>
        <rect width="24" height="2.25" y="7.875" fill="#FECC00"/>
        <rect width="2.25" height="18" x="7.125" fill="#FECC00"/>
      </svg>
    ),
    NO: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#EF2B2D"/>
        <rect width="24" height="2.25" y="7.875" fill="white"/>
        <rect width="2.25" height="18" x="7.125" fill="white"/>
        <rect width="24" height="1.125" y="8.4375" fill="#002868"/>
        <rect width="1.125" height="18" x="7.6875" fill="#002868"/>
      </svg>
    ),
    DK: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#C60C30"/>
        <rect width="24" height="2.25" y="7.875" fill="white"/>
        <rect width="2.25" height="18" x="7.125" fill="white"/>
      </svg>
    ),
    FI: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="white"/>
        <rect width="24" height="2.25" y="7.875" fill="#003580"/>
        <rect width="2.25" height="18" x="7.125" fill="#003580"/>
      </svg>
    ),
    CH: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#DA020E"/>
        <rect width="8" height="1.6" y="8.2" x="8" fill="white"/>
        <rect width="1.6" height="8" y="5" x="11.2" fill="white"/>
      </svg>
    ),
    AT: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="6" fill="#ED2939"/>
        <rect width="24" height="6" y="6" fill="white"/>
        <rect width="24" height="6" y="12" fill="#ED2939"/>
      </svg>
    ),
    BE: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="8" height="18" fill="#000000"/>
        <rect width="8" height="18" x="8" fill="#FFD700"/>
        <rect width="8" height="18" x="16" fill="#ED2939"/>
      </svg>
    ),
    PL: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="9" fill="white"/>
        <rect width="24" height="9" y="9" fill="#DC143C"/>
      </svg>
    ),
    PT: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="9.6" height="18" fill="#046A38"/>
        <rect width="14.4" height="18" x="9.6" fill="#DA020E"/>
        <circle cx="9.6" cy="9" r="3" fill="none" stroke="#FFD700" strokeWidth="0.5"/>
      </svg>
    ),
    // Asian Countries
    KR: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="white"/>
        <circle cx="12" cy="9" r="3" fill="none" stroke="#CD2E3A" strokeWidth="1.5"/>
        <path d="M12,6 A3,3 0 0,1 12,12" fill="#CD2E3A"/>
        <path d="M12,6 A3,3 0 0,0 12,12" fill="#0047A0"/>
      </svg>
    ),
    TH: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="3" fill="#ED1C24"/>
        <rect width="24" height="3" y="3" fill="white"/>
        <rect width="24" height="6" y="6" fill="#241D4F"/>
        <rect width="24" height="3" y="12" fill="white"/>
        <rect width="24" height="3" y="15" fill="#ED1C24"/>
      </svg>
    ),
    VN: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#DA020E"/>
        <polygon points="12,4 13.5,8 18,8 14.5,11 16,15 12,12 8,15 9.5,11 6,8 10.5,8" fill="#FFFF00"/>
      </svg>
    ),
    SG: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="9" fill="#ED2939"/>
        <rect width="24" height="9" y="9" fill="white"/>
        <circle cx="6" cy="6" r="2.5" fill="white"/>
        <circle cx="7" cy="6" r="2.5" fill="#ED2939"/>
        <g fill="white" transform="translate(14,3)">
          <polygon points="0,0 0.5,1.5 2,1 1,2.5 2.5,3 1,3.5 2,5 0.5,4.5 0,6 -0.5,4.5 -2,5 -1,3.5 -2.5,3 -1,2.5 -2,1 -0.5,1.5"/>
          <polygon points="3,0 3.3,0.9 4.2,0.6 3.8,1.5 4.5,1.8 3.8,2.1 4.2,3 3.3,2.7 3,3.6 2.7,2.7 1.8,3 2.2,2.1 1.5,1.8 2.2,1.5 1.8,0.6 2.7,0.9"/>
          <polygon points="6,0 6.3,0.9 7.2,0.6 6.8,1.5 7.5,1.8 6.8,2.1 7.2,3 6.3,2.7 6,3.6 5.7,2.7 4.8,3 5.2,2.1 4.5,1.8 5.2,1.5 4.8,0.6 5.7,0.9"/>
          <polygon points="1,3 1.3,3.9 2.2,3.6 1.8,4.5 2.5,4.8 1.8,5.1 2.2,6 1.3,5.7 1,6.6 0.7,5.7 -0.2,6 0.2,5.1 -0.5,4.8 0.2,4.5 -0.2,3.6 0.7,3.9"/>
          <polygon points="5,3 5.3,3.9 6.2,3.6 5.8,4.5 6.5,4.8 5.8,5.1 6.2,6 5.3,5.7 5,6.6 4.7,5.7 3.8,6 4.2,5.1 3.5,4.8 4.2,4.5 3.8,3.6 4.7,3.9"/>
        </g>
      </svg>
    ),
    MY: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#CC0001"/>
        <g fill="white">
          <rect width="24" height="1.3" y="0"/>
          <rect width="24" height="1.3" y="2.6"/>
          <rect width="24" height="1.3" y="5.2"/>
          <rect width="24" height="1.3" y="7.8"/>
          <rect width="24" height="1.3" y="10.4"/>
          <rect width="24" height="1.3" y="13"/>
          <rect width="24" height="1.3" y="15.6"/>
        </g>
        <rect width="12" height="9" fill="#010066"/>
        <circle cx="8" cy="6" r="2" fill="#FEDD00"/>
        <circle cx="9" cy="6" r="2" fill="#010066"/>
        <g fill="#FEDD00" transform="translate(6,4)">
          <polygon points="0,0 0.3,0.9 1.2,0.6 0.8,1.5 1.5,1.8 0.8,2.1 1.2,3 0.3,2.7 0,3.6 -0.3,2.7 -1.2,3 -0.8,2.1 -1.5,1.8 -0.8,1.5 -1.2,0.6 -0.3,0.9"/>
        </g>
      </svg>
    ),
    // Middle Eastern & African Countries
    SA: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#006C35"/>
        <g fill="white" transform="translate(6,6)">
          <text fontSize="8" fontFamily="serif">لا إله إلا الله محمد رسول الله</text>
        </g>
        <g fill="white" transform="translate(6,12)">
          <path d="M0,0 L6,0 L7,1 L6,2 L0,2 Z"/>
          <path d="M7,1 L8,0.5 L8,1.5 Z"/>
        </g>
      </svg>
    ),
    AE: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="6" height="18" fill="#FF0000"/>
        <rect width="6" height="6" x="6" fill="white"/>
        <rect width="6" height="6" x="6" y="6" fill="#000000"/>
        <rect width="6" height="6" x="6" y="12" fill="#00732F"/>
        <rect width="12" height="6" x="12" fill="white"/>
        <rect width="12" height="6" x="12" y="6" fill="#000000"/>
        <rect width="12" height="6" x="12" y="12" fill="#00732F"/>
      </svg>
    ),
    EG: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="6" fill="#CE1126"/>
        <rect width="24" height="6" y="6" fill="white"/>
        <rect width="24" height="6" y="12" fill="#000000"/>
        <g fill="#D4AF37" transform="translate(12,9)">
          <circle r="2" fill="none" stroke="#D4AF37" strokeWidth="0.5"/>
          <polygon points="0,-1.5 0.5,0 -0.5,0"/>
        </g>
      </svg>
    ),
    ZA: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#002395"/>
        <polygon points="0,18 8,9 0,0" fill="#000000"/>
        <polygon points="0,18 6,12 6,18" fill="#FFB612"/>
        <polygon points="0,0 6,6 6,0" fill="#DE3831"/>
        <polygon points="6,6 24,6 24,0 6,0" fill="#DE3831"/>
        <polygon points="6,12 24,12 24,18 6,18" fill="#007A4D"/>
        <polygon points="6,7.2 24,7.2 24,10.8 6,10.8" fill="white"/>
      </svg>
    ),
    // Generic/Fallback Flag
    DEFAULT: (
      <svg viewBox="0 0 24 18" className={className} width={size} height={size * 0.75}>
        <rect width="24" height="18" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1"/>
        <circle cx="12" cy="9" r="3" fill="#6B7280"/>
      </svg>
    )
  };

  // Return the specific flag or default
  return flags[countryCode.toUpperCase()] || flags.DEFAULT;
}