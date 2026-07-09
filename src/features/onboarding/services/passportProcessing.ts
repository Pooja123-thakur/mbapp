import type {
  PassportExtractedData,
  PassportOcrResult,
} from '@/features/onboarding/types/passportOcr';
import { sleep } from '@/utils/sleep';

/**
 * Placeholder for server-side OCR / passport parsing.
 * Replace this with a real API call when backend processing is ready.
 * For now, returns empty extracted data - real extraction happens server-side.
 */
function mockExtractedData(): PassportExtractedData {
  return {
    firstName: '',
    middleName: '',
    lastName: '',
    nationality: '',
    passportNumber: '',
  };
}

function hasLowConfidenceSignals(imageUri: string): boolean {
  const lower = imageUri.toLowerCase();
  return (
    lower.includes('blur') ||
    lower.includes('low') ||
    lower.includes('dark') ||
    lower.includes('cropped')
  );
}

export async function runPassportProcessing(
  imageUri: string,
): Promise<PassportOcrResult> {
  await sleep(2600);

  if (hasLowConfidenceSignals(imageUri)) {
    return {
      status: 'low_confidence',
      confidence: 0.58,
      message:
        'Image appears blurry. Try taking another photo in better lighting.',
    };
  }

  // Lightweight mock behavior until real OCR endpoint is integrated.
  if (Math.random() < 0.12) {
    return {
      status: 'failed',
      message:
        'We couldn’t clearly read your passport. Please upload a clearer image.',
    };
  }

  if (Math.random() < 0.22) {
    return {
      status: 'low_confidence',
      confidence: 0.63,
      message:
        'We couldn’t clearly read your passport. Please upload a clearer image.',
    };
  }

  return {
    status: 'success',
    confidence: 0.94,
    data: mockExtractedData(),
  };
}
