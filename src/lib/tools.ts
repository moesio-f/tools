export type ToolGroup = 'documentos' | 'texto' | 'rede' | 'desenvolvimento';

// Keep tint hexes in sync with --color-tool-* in src/app.css @theme.
export interface Tool {
  route: 'base64' | 'qr' | 'pdf' | 'pdf-compress' | 'images-to-pdf' | 'http' | 'cron';
  label: string;
  shortLabel: string;
  blurb: string;
  icon: string;
  group: ToolGroup;
  tint: string;
}

export function filterTools<T extends Pick<Tool, 'label' | 'blurb' | 'group'>>(
  tools: readonly T[],
  query: string,
): T[] {
  const normalized = query.trim().toLowerCase();
  if (normalized === '') return [...tools];
  const groupLabels = new Map(GROUPS.map((group) => [group.id, group.label]));
  return tools.filter((tool) =>
    `${tool.label} ${tool.blurb} ${groupLabels.get(tool.group) ?? ''}`
      .toLowerCase()
      .includes(normalized),
  );
}

export const GROUPS: readonly { id: ToolGroup; label: string; shortLabel: string }[] = [
  { id: 'documentos', label: 'Documentos', shortLabel: 'Docs' },
  { id: 'texto', label: 'Texto', shortLabel: 'Texto' },
  { id: 'rede', label: 'Rede', shortLabel: 'Rede' },
  { id: 'desenvolvimento', label: 'Desenvolvimento', shortLabel: 'Dev' },
];

export function planMobileNav<T extends { id: string }>(
  groups: readonly T[],
  maxGroups = 4,
): { visible: T[]; overflow: T[] } {
  if (groups.length <= maxGroups) return { visible: [...groups], overflow: [] };
  return {
    visible: groups.slice(0, maxGroups - 1),
    overflow: groups.slice(maxGroups - 1),
  };
}

export const TOOLS: readonly Tool[] = [
  {
    route: 'pdf',
    label: 'Editor de PDF',
    shortLabel: 'PDF',
    blurb: 'Juntar, organizar e comprimir PDFs',
    icon: 'pdf',
    group: 'documentos',
    tint: '#cf4b2a',
  },
  {
    route: 'pdf-compress',
    label: 'Comprimir PDF',
    shortLabel: 'Comprimir',
    blurb: 'Reduzir o tamanho de um PDF',
    icon: 'pdf-compress',
    group: 'documentos',
    tint: '#7c5cd6',
  },
  {
    route: 'images-to-pdf',
    label: 'Imagens para PDF',
    shortLabel: 'Imagens',
    blurb: 'Converter fotos em um PDF A4',
    icon: 'images-to-pdf',
    group: 'documentos',
    tint: '#0e9384',
  },
  {
    route: 'qr',
    label: 'QR code',
    shortLabel: 'QR code',
    blurb: 'Gerar QR com ícone no centro',
    icon: 'qr',
    group: 'texto',
    tint: '#2456e6',
  },
  {
    route: 'base64',
    label: 'Base64',
    shortLabel: 'Base64',
    blurb: 'Codificar e decodificar texto',
    icon: 'base64',
    group: 'texto',
    tint: '#b97d10',
  },
  {
    route: 'http',
    label: 'Requisição HTTP',
    shortLabel: 'HTTP',
    blurb: 'Enviar pedidos HTTP e ler a resposta',
    icon: 'http',
    group: 'rede',
    tint: '#0e7490',
  },
  {
    route: 'cron',
    label: 'Cron',
    shortLabel: 'Cron',
    blurb: 'Descrever horários cron e próximos disparos',
    icon: 'cron',
    group: 'desenvolvimento',
    tint: '#4f46e5',
  },
];
