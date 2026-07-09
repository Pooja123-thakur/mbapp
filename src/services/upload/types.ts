export type PresignedUpload = {
  uploadUrl: string;
  headers?: Record<string, string>;
};

export type UploadProgress = {
  loaded: number;
  total?: number;
};

export type UploadRequest = {
  fileUri: string;
  mimeType?: string;
  presigned: PresignedUpload;
  onProgress?: (progress: UploadProgress) => void;
};

export type UploadResult = {
  status: number;
};
