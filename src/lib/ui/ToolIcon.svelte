<script lang="ts">
  import Circle from '@lucide/svelte/icons/circle';
  import Clock from '@lucide/svelte/icons/clock';
  import CodeXml from '@lucide/svelte/icons/code-xml';
  import FileDown from '@lucide/svelte/icons/file-down';
  import FileText from '@lucide/svelte/icons/file-text';
  import Globe from '@lucide/svelte/icons/globe';
  import ImagePlus from '@lucide/svelte/icons/image-plus';
  import QrCode from '@lucide/svelte/icons/qr-code';

  let { icon, size = 20 }: { icon: string; size?: number } = $props();

  const icons: Record<string, typeof Circle> = {
    base64: CodeXml,
    qr: QrCode,
    pdf: FileText,
    'pdf-compress': FileDown,
    'images-to-pdf': ImagePlus,
    cron: Clock,
    http: Globe,
  };
  const Icon = $derived(icons[icon] ?? Circle);
</script>

<Icon {size} aria-hidden="true" />
