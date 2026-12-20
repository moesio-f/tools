export interface Tool {
  route: 'base64' | 'qr' | 'pdf' | 'pdf-compress' | 'images-to-pdf';
  label: string;
  blurb: string;
  icon: string;
}

export const TOOLS: readonly Tool[] = [
  { route: 'pdf', label: 'Editor de PDF', blurb: 'Juntar, organizar e comprimir PDFs', icon: 'pdf' },
  {
    route: 'pdf-compress',
    label: 'Comprimir PDF',
    blurb: 'Reduzir o tamanho de um PDF',
    icon: 'pdf-compress',
  },
  {
    route: 'images-to-pdf',
    label: 'Imagens para PDF',
    blurb: 'Converter fotos em um PDF A4',
    icon: 'images-to-pdf',
  },
  { route: 'base64', label: 'Base64', blurb: 'Codificar e decodificar texto', icon: 'base64' },
  { route: 'qr', label: 'QR code', blurb: 'Gerar QR com ícone no centro', icon: 'qr' },
];
