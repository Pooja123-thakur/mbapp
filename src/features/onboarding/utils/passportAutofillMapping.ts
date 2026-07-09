import type { PassportExtractedData } from '@/features/onboarding/types/passportOcr';

export function mapExtractedPassportData(
  extractedData: PassportExtractedData | null,
): PassportExtractedData {
  if (!extractedData) {
    return {
      firstName: '',
      middleName: '',
      lastName: '',
      nationality: '',
      passportNumber: '',
    };
  }

  return {
    firstName: extractedData.firstName || '',
    middleName: extractedData.middleName || '',
    lastName: extractedData.lastName || '',
    nationality: extractedData.nationality || '',
    passportNumber: extractedData.passportNumber || '',
  };
}
