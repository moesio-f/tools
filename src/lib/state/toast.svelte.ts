import { createToaster } from '@skeletonlabs/skeleton-svelte';

export const toaster = createToaster({ overlap: true });

export function toastSuccess(message: string): void {
  toaster.success({ title: message, duration: 3000 });
}
