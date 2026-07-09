import { apiClient } from '@/api/client';
import { ApiError } from '@/api/types/errors';

export type UserDocument = {
  id: number;
  fileName: string;
  documentType: string | null;
  mimeType: string | null;
  createdAt: string | null;
};

export type PresignUploadResult = {
  uploadUrl: string;
  documentId: number;
  fileKey: string;
};

function normalizeUserDocuments(data: unknown): UserDocument[] {
  if (!data || typeof data !== 'object') {
    return [];
  }

  const root = data as Record<string, unknown>;
  const list = Array.isArray(root.data)
    ? root.data
    : Array.isArray(root.documents)
      ? root.documents
      : Array.isArray(root)
        ? root
        : [];

  return list
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const row = item as Record<string, unknown>;
      const id = row.id ?? row.document_id ?? row.documentId;
      const fileName = row.file_name ?? row.fileName ?? row.name;
      if (typeof id !== 'number' || typeof fileName !== 'string') {
        return null;
      }
      const documentType = row.document_type ?? row.documentType;
      const mimeType = row.mime_type ?? row.mimeType;
      const createdAt = row.created_at ?? row.createdAt;
      return {
        id,
        fileName,
        documentType: typeof documentType === 'string' ? documentType : null,
        mimeType: typeof mimeType === 'string' ? mimeType : null,
        createdAt: typeof createdAt === 'string' ? createdAt : null,
      };
    })
    .filter((item): item is UserDocument => item != null);
}

function normalizePresignUpload(data: unknown): PresignUploadResult | null {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const root = data as Record<string, unknown>;
  const layer =
    root.data != null && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;
  const uploadUrl = layer.upload_url ?? layer.uploadUrl;
  const documentId = layer.document_id ?? layer.documentId;
  const fileKey = layer.file_key ?? layer.fileKey;
  if (
    typeof uploadUrl !== 'string' ||
    typeof documentId !== 'number' ||
    typeof fileKey !== 'string'
  ) {
    return null;
  }
  return { uploadUrl, documentId, fileKey };
}

export async function listUserDocuments(
  userId: number,
): Promise<UserDocument[]> {
  const { data } = await apiClient.get<unknown>(
    `/api/documents/user/${userId}`,
  );
  return normalizeUserDocuments(data);
}

export async function presignDocumentUpload(body: {
  file_name: string;
  mime_type: string;
  document_type?: string;
  travel_request_id?: number;
}): Promise<PresignUploadResult> {
  const { data } = await apiClient.post<unknown>(
    '/api/documents/presign',
    body,
  );
  const result = normalizePresignUpload(data);
  if (!result) {
    throw new ApiError('Could not prepare document upload.', {
      code: 'unknown',
    });
  }
  return result;
}

export async function confirmDocumentUpload(documentId: number): Promise<void> {
  await apiClient.post(`/api/documents/confirm`, { document_id: documentId });
}

export async function getDocumentDownloadUrl(
  documentId: number,
): Promise<string> {
  const { data } = await apiClient.get<unknown>(
    `/api/documents/${documentId}/download-url`,
  );
  if (!data || typeof data !== 'object') {
    throw new ApiError('Could not get download URL.', { code: 'unknown' });
  }
  const root = data as Record<string, unknown>;
  const layer =
    root.data != null && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;
  const url = layer.download_url ?? layer.downloadUrl ?? layer.url;
  if (typeof url !== 'string') {
    throw new ApiError('Could not get download URL.', { code: 'unknown' });
  }
  return url;
}
