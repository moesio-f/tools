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
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M7.5 13.5 2.5 11.5c-.6-.2-.6-1 0-1.2l5.5-1.5Z" />
      <ellipse cx="11" cy="15" rx="5.6" ry="3.4" />
      <path d="M13.5 13.2 17.4 7.2" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" />
      <ellipse cx="19" cy="6.2" rx="2.9" ry="2.1" transform="rotate(-18 19 6.2)" />
      <rect x="7.2" y="16.4" width="2.5" height="4.5" rx="1.2" />
      <rect x="12.4" y="16.4" width="2.5" height="4.5" rx="1.2" />
      <circle cx="19.8" cy="5.7" r=".85" fill="#ffffff" />
    </svg>`,
  },
  {
    id: 'link',
    label: 'Link',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ${STROKE}>
      <path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" />
      <path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" />
      <path d="m9 15 6-6" />
    </svg>`,
  },
  {
    id: 'wifi',
    label: 'Wi-Fi',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ${STROKE}>
      <path d="M12 20h.01" />
      <path d="M2 8.82a15 15 0 0 1 20 0" />
      <path d="M5 12.859a10 10 0 0 1 14 0" />
      <path d="M8.5 16.429a5 5 0 0 1 7 0" />
    </svg>`,
  },
  {
    id: 'mail',
    label: 'E-mail',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ${STROKE}>
      <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </svg>`,
  },
  {
    id: 'heart',
    label: 'Coração',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ${STROKE}>
      <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
    </svg>`,
  },
];
