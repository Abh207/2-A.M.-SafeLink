import React from 'react';

export type DashboardTileId =
  | 'announce'
  | 'edu-revolution'
  | 'fee-statement'
  | 'attendance'
  | 'assignment'
  | 'results'
  | 'exams'
  | 'rms-status'
  | 'practical-feedback'
  | 'view-marks'
  | 'make-up-adjustment'
  | 'mess-food-scanner'
  | 'time-table'
  | 'safelink-entry';

export function LpuTileIcon({ id }: { id: DashboardTileId }) {
  const gradId = `lpuGrad-${id}`;
  const defs = (
    <defs>
      <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F47F7F" />
        <stop offset="55%" stopColor="#FFB18B" />
        <stop offset="100%" stopColor="#FFD76D" />
      </linearGradient>
    </defs>
  );

  const svgProps: React.SVGProps<SVGSVGElement> = {
    viewBox: '0 0 48 48',
    fill: 'none',
    className: 'h-11 w-11',
    'aria-hidden': true,
  };

  switch (id) {
    case 'announce':
      return (
        <svg {...svgProps}>
          {defs}
          <path
            d="M10 21v6a2 2 0 0 0 2 2h4l13 6V13l-13 6h-4a2 2 0 0 0-2 2Z"
            stroke="#262626"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M16 29l2 8h4l-1.5-6" stroke="#262626" strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 17l5-3M35 24h6M34 31l5 3" stroke={`url(#${gradId})`} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'edu-revolution':
      return (
        <svg {...svgProps}>
          {defs}
          <path d="M12 20l12-6 12 6-12 6-12-6Z" stroke={`url(#${gradId})`} strokeWidth="2" strokeLinejoin="round" />
          <path d="M34 21v7" stroke={`url(#${gradId})`} strokeWidth="2" strokeLinecap="round" />
          <rect x="13" y="24" width="22" height="11" rx="2" stroke="#262626" strokeWidth="1.9" />
          <path d="M9 38h30" stroke="#262626" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'fee-statement':
      return (
        <svg {...svgProps}>
          {defs}
          <path d="M11 16c4-3 8-3 11 0l3 3h-6" stroke="#262626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="14" y="23" width="23" height="14" rx="2" stroke={`url(#${gradId})`} strokeWidth="2.1" />
          <circle cx="25.5" cy="30" r="3.5" stroke={`url(#${gradId})`} strokeWidth="2" />
        </svg>
      );

    case 'attendance':
      return (
        <svg {...svgProps}>
          {defs}
          <rect x="12" y="10" width="24" height="30" rx="3" stroke="#262626" strokeWidth="2" />
          <path d="M19 10V7h10v3" stroke="#262626" strokeWidth="2" />
          <rect x="16" y="15" width="16" height="18" rx="1.5" stroke={`url(#${gradId})`} strokeWidth="1.8" />
          <circle cx="24" cy="22" r="4" stroke={`url(#${gradId})`} strokeWidth="1.8" />
          <path d="M22 22l1.5 1.5L26.5 20.5" stroke={`url(#${gradId})`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 29h10" stroke={`url(#${gradId})`} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'assignment':
      return (
        <svg {...svgProps}>
          {defs}
          <rect x="16" y="9" width="22" height="29" rx="2" stroke="#262626" strokeWidth="1.8" />
          <path d="M10 14v21l2 4 2-4V14a2 2 0 0 0-4 0Z" stroke="#262626" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="21" cy="17" r="2" stroke={`url(#${gradId})`} strokeWidth="1.7" />
          <path d="M25 17h9" stroke={`url(#${gradId})`} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="21" cy="24" r="2" stroke={`url(#${gradId})`} strokeWidth="1.7" />
          <path d="M25 24h9" stroke={`url(#${gradId})`} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="21" cy="31" r="2" stroke={`url(#${gradId})`} strokeWidth="1.7" />
          <path d="M25 31h9" stroke={`url(#${gradId})`} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'results':
      return (
        <svg {...svgProps}>
          {defs}
          <rect x="12" y="9" width="24" height="30" rx="2" stroke="#262626" strokeWidth="1.9" />
          <circle cx="24" cy="17" r="4.5" stroke={`url(#${gradId})`} strokeWidth="1.8" />
          <path d="M24 12.5V17h4.5" stroke={`url(#${gradId})`} strokeWidth="1.8" />
          <path d="M17 34v-5M22 34v-7M27 34v-9M32 34v-6" stroke={`url(#${gradId})`} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'exams':
      return (
        <svg {...svgProps}>
          {defs}
          <rect x="11" y="10" width="20" height="28" rx="2" stroke="#262626" strokeWidth="1.9" />
          <text x="21" y="18" textAnchor="middle" fill="#262626" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
            EXAM
          </text>
          <path d="M15 23h12M15 28h12M15 33h8" stroke={`url(#${gradId})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M35 13v22l2 4 2-4V13h-4Z" stroke="#262626" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );

    case 'rms-status':
      return (
        <svg {...svgProps}>
          {defs}
          <rect x="10" y="12" width="26" height="22" rx="2.5" stroke="#262626" strokeWidth="1.9" />
          <path d="M16 9v5M30 9v5M10 19h26" stroke="#262626" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="14" y="23" width="4" height="3.5" rx="0.5" stroke={`url(#${gradId})`} strokeWidth="1.5" />
          <rect x="21" y="23" width="4" height="3.5" rx="0.5" stroke={`url(#${gradId})`} strokeWidth="1.5" />
          <circle cx="33" cy="33" r="6" fill="#FFFBEF" stroke="#262626" strokeWidth="1.9" />
          <path d="M30.5 33l1.8 1.8 3.2-3.3" stroke="#262626" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'practical-feedback':
      return (
        <svg {...svgProps}>
          {defs}
          <rect x="11" y="10" width="26" height="16" rx="2" stroke="#262626" strokeWidth="1.9" />
          <path d="M24 14l1.5 3 3.3.5-2.4 2.3.6 3.2-3-1.6-3 1.6.6-3.2-2.4-2.3 3.3-.5 1.5-3Z" stroke={`url(#${gradId})`} strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="16" cy="31" r="2.8" stroke={`url(#${gradId})`} strokeWidth="1.7" />
          <circle cx="24" cy="31" r="2.8" stroke={`url(#${gradId})`} strokeWidth="1.7" />
          <circle cx="32" cy="31" r="2.8" stroke={`url(#${gradId})`} strokeWidth="1.7" />
          <path d="M12 39c0-2.5 2-4 4-4s4 1.5 4 4M20 39c0-2.5 2-4 4-4s4 1.5 4 4M28 39c0-2.5 2-4 4-4s4 1.5 4 4" stroke={`url(#${gradId})`} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'view-marks':
    case 'make-up-adjustment':
    case 'mess-food-scanner':
    case 'time-table':
      return (
        <svg {...svgProps}>
          {defs}
          <circle cx="24" cy="12" r="4" stroke="#262626" strokeWidth="1.9" />
          <path d="M22.2 12l1.2 1.2 2.4-2.4" stroke="#262626" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 17v-3h6M34 17v-3h-6M24 16v3" stroke="#262626" strokeWidth="1.7" strokeLinecap="round" />
          <rect x="9" y="19" width="8" height="8" rx="1" stroke="#262626" strokeWidth="1.7" />
          <rect x="20" y="19" width="8" height="8" rx="1" stroke={`url(#${gradId})`} strokeWidth="1.8" />
          <rect x="31" y="19" width="8" height="8" rx="1" stroke="#262626" strokeWidth="1.7" />
          <rect x="9" y="30" width="8" height="8" rx="1" stroke="#262626" strokeWidth="1.7" />
          <rect x="20" y="30" width="8" height="8" rx="1" stroke={`url(#${gradId})`} strokeWidth="1.8" />
          <rect x="31" y="30" width="8" height="8" rx="1" stroke="#262626" strokeWidth="1.7" />
        </svg>
      );

    case 'safelink-entry':
      return (
        <svg {...svgProps}>
          {defs}
          <path
            d="M14 29V21a10 10 0 0 1 20 0v8"
            stroke="#E53935"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M10 34h28v4a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2v-4Z" stroke="#262626" strokeWidth="2" />
          <path d="M24 7v4M11 12l3 3M37 12l-3 3" stroke="#E53935" strokeWidth="2.2" strokeLinecap="round" />
          <text
            x="24"
            y="27"
            textAnchor="middle"
            fill="#E53935"
            fontSize="9"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            SOS
          </text>
        </svg>
      );
  }
}
