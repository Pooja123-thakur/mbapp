import { useLocalSearchParams, useRouter } from 'expo-router';

import { toast } from '@/components/ui/toast';
import { EditVisaDetailsModal } from '@/features/onboarding/components/edit-visa-details-modal';

export function EditVisaDetailsScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();

  const handleSaved = () => {
    toast.savedSuccessfully();
  };

  const handleClose = () => {
    if (returnTo === 'order-summary') {
      router.replace('/onboarding/order-summary');
      return;
    }

    router.back();
  };

  return (
    <EditVisaDetailsModal
      visible
      presentation="screen"
      onClose={handleClose}
      onSaved={handleSaved}
    />
  );
}
