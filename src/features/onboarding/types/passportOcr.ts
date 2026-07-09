export type PassportOcrStatus =
  | 'idle'
  | 'uploading'
  | 'processing'
  | 'success'
  | 'low_confidence'
  | 'failed';

export type PassportExtractedData = {
  firstName: string;
  middleName: string;
  lastName: string;
  nationality: string;
  passportNumber: string;
};

export type PassportUploadedImage = {
  uri: string;
  fileName: string;
};

export type PassportOcrResult = {
  status: Extract<PassportOcrStatus, 'success' | 'low_confidence' | 'failed'>;
  confidence?: number;
  message?: string;
  data?: PassportExtractedData;
};
