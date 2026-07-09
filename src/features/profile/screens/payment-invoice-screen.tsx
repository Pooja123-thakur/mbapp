import { useRouter } from 'expo-router';

import { toast } from '@/components/ui/toast';
import { PaymentHistoryRow } from '@/features/profile/components/payment-history-row';
import { PaymentSummaryCard } from '@/features/profile/components/payment-summary-card';
import { ProfileDetailScreenLayout } from '@/features/profile/components/profile-detail-screen-layout';
import { ProfileListCard } from '@/features/profile/components/profile-list-card';
import { ProfileSectionHeader } from '@/features/profile/components/profile-section-header';
import { RecentPaymentRow } from '@/features/profile/components/recent-payment-row';
import {
  PAYMENT_HISTORY,
  PAYMENT_SUMMARY,
  type PaymentHistoryItem,
  RECENT_PAYMENTS,
} from '@/features/profile/constants/paymentData';
import { useProfileDetailMetrics } from '@/features/profile/constants/profileLayout';

export function PaymentInvoiceScreen() {
  const router = useRouter();
  const { sectionGap } = useProfileDetailMetrics();

  const handleDownloadInvoice = (item: PaymentHistoryItem) => {
    toast.success(`Downloading invoice ${item.invoiceNumber}...`);
  };

  return (
    <ProfileDetailScreenLayout
      title="Payment & Invoice"
      onPressBack={() => router.back()}
    >
      <PaymentSummaryCard summary={PAYMENT_SUMMARY} />

      <ProfileSectionHeader title="Recent Payments" />
      <ProfileListCard>
        {RECENT_PAYMENTS.map((payment, index) => (
          <RecentPaymentRow
            key={payment.id}
            payment={payment}
            isLast={index === RECENT_PAYMENTS.length - 1}
          />
        ))}
      </ProfileListCard>

      <ProfileSectionHeader
        title="Recent Payments"
        style={{ marginTop: sectionGap }}
      />

      <ProfileListCard>
        {PAYMENT_HISTORY.map((item, index) => (
          <PaymentHistoryRow
            key={item.id}
            item={item}
            isLast={index === PAYMENT_HISTORY.length - 1}
            onPressDownload={handleDownloadInvoice}
          />
        ))}
      </ProfileListCard>
    </ProfileDetailScreenLayout>
  );
}
