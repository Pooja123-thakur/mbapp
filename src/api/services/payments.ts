import { apiClient } from '@/api/client';
import { ApiError } from '@/api/types/errors';

export type PaymentRecord = {
  id: number;
  amount: number;
  currency: string;
  status: string;
  createdAt: string | null;
  travelRequestId: number | null;
};

export type StripeCheckoutSession = {
  sessionId: string;
  checkoutUrl: string;
};

function normalizePayments(data: unknown): PaymentRecord[] {
  if (!data || typeof data !== 'object') {
    return [];
  }
  const root = data as Record<string, unknown>;
  const list = Array.isArray(root.data)
    ? root.data
    : Array.isArray(root.payments)
      ? root.payments
      : Array.isArray(root)
        ? root
        : [];

  return list
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const row = item as Record<string, unknown>;
      const id = row.id ?? row.payment_id ?? row.paymentId;
      const amount = row.amount;
      const currency = row.currency;
      const status = row.status ?? row.payment_status ?? row.paymentStatus;
      if (
        typeof id !== 'number' ||
        typeof amount !== 'number' ||
        typeof currency !== 'string' ||
        typeof status !== 'string'
      ) {
        return null;
      }
      const createdAt = row.created_at ?? row.createdAt;
      const travelRequestId = row.travel_request_id ?? row.travelRequestId;
      return {
        id,
        amount,
        currency,
        status,
        createdAt: typeof createdAt === 'string' ? createdAt : null,
        travelRequestId:
          typeof travelRequestId === 'number' ? travelRequestId : null,
      };
    })
    .filter((item): item is PaymentRecord => item != null);
}

function normalizeStripeSession(data: unknown): StripeCheckoutSession | null {
  if (!data || typeof data !== 'object') {
    return null;
  }
  const root = data as Record<string, unknown>;
  const layer =
    root.data != null && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;
  const sessionId = layer.session_id ?? layer.sessionId;
  const checkoutUrl = layer.checkout_url ?? layer.checkoutUrl ?? layer.url;
  if (typeof sessionId !== 'string' || typeof checkoutUrl !== 'string') {
    return null;
  }
  return { sessionId, checkoutUrl };
}

export async function listMyPayments(): Promise<PaymentRecord[]> {
  const { data } = await apiClient.get<unknown>('/api/payments/my-payments');
  return normalizePayments(data);
}

export async function createStripeCheckoutSession(body: {
  travel_request_id: number;
}): Promise<StripeCheckoutSession> {
  const { data } = await apiClient.post<unknown>(
    '/api/payments/stripe-checkout/create-session',
    body,
  );
  const session = normalizeStripeSession(data);
  if (!session) {
    throw new ApiError('Could not start checkout.', { code: 'unknown' });
  }
  return session;
}

export async function verifyStripeCheckoutSession(body: {
  session_id: string;
}): Promise<void> {
  await apiClient.post('/api/payments/stripe-checkout/verify-session', body);
}

export async function getPaymentInvoiceUrl(paymentId: number): Promise<string> {
  const { data } = await apiClient.get<unknown>(
    `/api/payments/${paymentId}/invoice`,
  );
  if (!data || typeof data !== 'object') {
    throw new ApiError('Could not load invoice.', { code: 'unknown' });
  }
  const root = data as Record<string, unknown>;
  const layer =
    root.data != null && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;
  const url = layer.invoice_url ?? layer.invoiceUrl ?? layer.url;
  if (typeof url !== 'string') {
    throw new ApiError('Could not load invoice.', { code: 'unknown' });
  }
  return url;
}
