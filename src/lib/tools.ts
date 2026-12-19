export interface Tool {
  route: 'base64' | 'qr' | 'pdf';
  label: string;
  blurb: string;
  icon: string;
}

export const TOOLS: readonly Tool[] = [
  { route: 'base64', label: 'Base64', blurb: 'Codificar e decodificar texto', icon: 'base64' },
  { route: 'qr', label: 'QR code', blurb: 'Gerar QR com ícone no centro', icon: 'qr' },
  { route: 'pdf', label: 'PDF', blurb: 'Juntar, organizar e comprimir PDFs', icon: 'pdf' },
];
