export interface QrIcon {
  id: string;
  label: string;
  svg: string;
}

export const ICONS: readonly QrIcon[] = [
  {
    id: 'dinossauro',
    label: 'Dinossauro',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor">
      <rect x="1" y="9" width="3" height="2" />
      <rect x="4" y="6" width="6" height="5" />
      <rect x="8" y="4" width="3" height="3" />
      <rect x="9" y="2" width="4" height="3" />
      <rect x="12" y="4" width="3" height="2" />
      <rect x="10" y="8" width="2" height="1" />
      <rect x="5" y="11" width="2" height="3" />
      <rect x="8" y="11" width="2" height="3" />
    </svg>`,
  },
  {
    id: 'link',
    label: 'Link',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor">
      <path fill-rule="evenodd" d="M1 5h6v2h2V5h6v6h-6v-2H7v2H1V5zm2 2v2h2V7H3zm8 0v2h2V7h-2z" />
    </svg>`,
  },
  {
    id: 'wifi',
    label: 'Wi-Fi',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square">
      <path d="M2 6a9 9 0 0 1 12 0M4 9a6 6 0 0 1 8 0M6 12a3 3 0 0 1 4 0" />
      <rect x="7" y="13" width="2" height="2" fill="currentColor" stroke="none" />
    </svg>`,
  },
  {
    id: 'mail',
    label: 'E-mail',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="none" stroke="currentColor" stroke-width="2">
      <rect x="2" y="4" width="12" height="8" />
      <path d="M3 5l5 4 5-4" />
    </svg>`,
  },
  {
    id: 'heart',
    label: 'Coração',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor">
      <rect x="3" y="4" width="4" height="2" />
      <rect x="9" y="4" width="4" height="2" />
      <rect x="2" y="6" width="12" height="3" />
      <rect x="4" y="9" width="8" height="2" />
      <rect x="6" y="11" width="4" height="2" />
      <rect x="7" y="13" width="2" height="1" />
    </svg>`,
  },
];
