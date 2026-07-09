import type { UploadRequest, UploadResult } from '@/services/upload/types';

/**
 * Performs a direct upload to a presigned URL (for example, S3).
 * Wire `fetchPresignedUpload` from your API layer when endpoints exist.
 */
export async function uploadWithPresignedUrl(
  request: UploadRequest,
): Promise<UploadResult> {
  const body = await fetch(request.fileUri);
  const blob = await body.blob();

  const response = await fetch(request.presigned.uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': request.mimeType ?? 'application/octet-stream',
      ...request.presigned.headers,
    },
    body: blob,
  });

  return { status: response.status };
}
