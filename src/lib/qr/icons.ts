export interface QrIcon {
  id: string;
  label: string;
  svg: string;
}

const STROKE = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

export const ICONS: readonly QrIcon[] = [
  {
    id: 'dinossauro',
    label: 'Dinossauro',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 12.8 1.6 17.4 6.2 16.6Z" />
      <ellipse cx="9.5" cy="15" rx="6.2" ry="3.4" />
      <path d="M12.5 13 16.8 7.2" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" />
      <ellipse cx="18.3" cy="6.1" rx="3" ry="2" transform="rotate(-16 18.3 6.1)" />
      <rect x="5.8" y="16.2" width="2.6" height="4.4" rx="1.1" />
      <rect x="12" y="16.2" width="2.6" height="4.4" rx="1.1" />
      <circle cx="19.2" cy="5.6" r=".9" fill="#ffffff" />
    </svg>`,
  },
  {
    id: 'link',
    label: 'Link',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>`,
  },
  {
    id: 'wifi',
    label: 'Wi-Fi',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
      <path d="M12 20h.01" />
      <path d="M2 8.82a15 15 0 0 1 20 0" />
      <path d="M5 12.86a10 10 0 0 1 14 0" />
      <path d="M8.5 16.43a5 5 0 0 1 7 0" />
    </svg>`,
  },
  {
    id: 'mail',
    label: 'E-mail',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>`,
  },
  {
    id: 'heart',
    label: 'Coração',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${STROKE}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>`,
  },
];
