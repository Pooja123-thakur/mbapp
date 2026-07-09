import { AboutYouScreen } from '@/features/application/screens/about-you-screen';
import { DocumentsContent } from '@/features/application/screens/documents-content';
import { PassportVisaHistoryContent } from '@/features/application/screens/passport-visa-history-content';
import { ReviewContent } from '@/features/application/screens/review-content';
import { StayContactsContent } from '@/features/application/screens/stay-contacts-content';
import { TripDetailsContent } from '@/features/application/screens/trip-details-content';
import { WorkFundsContent } from '@/features/application/screens/work-funds-content';

export function ApplicationStepContent({ step }: { step: number }) {
  switch (step) {
    case 1:
      return <AboutYouScreen />;
    case 2:
      return <PassportVisaHistoryContent />;
    case 3:
      return <WorkFundsContent />;
    case 4:
      return <TripDetailsContent />;
    case 5:
      return <StayContactsContent />;
    case 6:
      return <DocumentsContent />;
    case 7:
      return <ReviewContent />;
    default:
      return null;
  }
}
