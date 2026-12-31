import type { Rotation } from './model';

export type ImagesPdfErrorCode = 'decode' | 'unsupported' | 'memory' | 'failed';

export class ImagesPdfError extends Error {
  constructor(
    public code: ImagesPdfErrorCode,
    message?: string,
    public imageId?: string,
    public imageName?: string,
  ) {
    super(message ?? code);
    this.name = 'ImagesPdfError';
  }
}

export interface ImageInput {
  id: string;
  name: string;
  file: Blob;
  rotation?: Rotation;
}

export interface ImagesProgressEvent {
  current: number;
  total: number;
  name: string;
}

export interface ImagesWorkerRequest {
  id: number;
  type: 'generate';
  images: ImageInput[];
}

export type ImagesWorkerResponse =
  | { id: number; type: 'progress'; progress: ImagesProgressEvent }
  | { id: number; type: 'result'; ok: true; value: Uint8Array }
  | {
      id: number;
      type: 'result';
      ok: false;
      error: ImagesPdfErrorCode;
      message?: string;
      imageId?: string;
      imageName?: string;
    };
