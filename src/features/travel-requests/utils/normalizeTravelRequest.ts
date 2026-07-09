import type {
  CreateTravelRequestResult,
  PricePreviewResult,
  TravelRequestDetail,
  TravelRequestListResult,
  TravelRequestSummary,
} from '@/features/travel-requests/types/travelRequest';

function asRecord(value: unknown): Record<string, unknown> | null {
  return value != null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function unwrapDataLayer(data: unknown): Record<string, unknown> {
  const root = asRecord(data) ?? {};
  const nested = asRecord(root.data);
  return nested ?? root;
}

export function normalizeTravelRequestSummary(
  raw: unknown,
): TravelRequestSummary | null {
  const item = asRecord(raw);
  if (!item) {
    return null;
  }

  const requestId = asNumber(item.request_id ?? item.requestId);
  if (requestId == null) {
    return null;
  }

  return {
    requestId,
    requestCode: asString(item.request_code ?? item.requestCode),
    status: asString(item.status) ?? 'UNKNOWN',
    paymentStatus:
      asString(item.payment_status ?? item.paymentStatus) ?? 'PENDING',
    documentStatus:
      asString(item.document_status ?? item.documentStatus) ?? 'PENDING',
    totalPrice: asNumber(item.total_price ?? item.totalPrice),
    amountDue: asNumber(item.amount_due ?? item.amountDue) ?? 0,
    currency: asString(item.currency) ?? 'USD',
    hasVisa: Boolean(item.has_visa ?? item.hasVisa),
    hasFlight: Boolean(item.has_flight ?? item.hasFlight),
    hasHotel: Boolean(item.has_hotel ?? item.hasHotel),
    hasInsurance: Boolean(item.has_insurance ?? item.hasInsurance),
    visaDetails: asRecord(item.visa_details ?? item.visaDetails),
    generalInformation: asRecord(
      item.general_information ?? item.generalInformation,
    ),
    createdAt:
      asString(item.created_at ?? item.createdAt) ?? new Date(0).toISOString(),
    updatedAt:
      asString(item.updated_at ?? item.updatedAt) ?? new Date(0).toISOString(),
  };
}

export function normalizeTravelRequestList(
  data: unknown,
): TravelRequestListResult {
  const layer = unwrapDataLayer(data);
  const rows = Array.isArray(layer.data) ? layer.data : [];
  const normalized = rows
    .map(normalizeTravelRequestSummary)
    .filter((item): item is TravelRequestSummary => item != null);

  return {
    data: normalized,
    total: asNumber(layer.total) ?? normalized.length,
    offset: asNumber(layer.offset) ?? 0,
    limit: asNumber(layer.limit) ?? normalized.length,
  };
}

export function normalizeTravelRequestDetail(
  data: unknown,
): TravelRequestDetail | null {
  const layer = unwrapDataLayer(data);
  const summary = normalizeTravelRequestSummary(layer);
  if (!summary) {
    return null;
  }

  const travelers = Array.isArray(layer.travelers)
    ? layer.travelers.filter(
        (item): item is Record<string, unknown> => asRecord(item) != null,
      )
    : [];

  const payments = Array.isArray(layer.payments)
    ? layer.payments.filter(
        (item): item is Record<string, unknown> => asRecord(item) != null,
      )
    : undefined;

  const documents = Array.isArray(layer.documents)
    ? layer.documents.filter(
        (item): item is Record<string, unknown> => asRecord(item) != null,
      )
    : undefined;

  return {
    ...summary,
    travelers,
    payments,
    documents,
  };
}

export function normalizePricePreview(data: unknown): PricePreviewResult {
  const layer = unwrapDataLayer(data);

  return {
    grossTotal: asNumber(layer.gross_total ?? layer.grossTotal) ?? 0,
    loyaltyDiscount:
      asNumber(layer.loyalty_discount ?? layer.loyaltyDiscount) ?? 0,
    couponDiscount:
      asNumber(layer.coupon_discount ?? layer.couponDiscount) ?? 0,
    netTotal: asNumber(layer.net_total ?? layer.netTotal) ?? 0,
    currency: asString(layer.currency) ?? 'USD',
    couponValid:
      typeof (layer.coupon_valid ?? layer.couponValid) === 'boolean'
        ? (layer.coupon_valid ?? layer.couponValid)
        : null,
    couponMessage: asString(layer.coupon_message ?? layer.couponMessage),
    urgencyFee: asNumber(layer.urgency_fee ?? layer.urgencyFee) ?? 0,
  };
}

export function normalizeCreateTravelRequestResult(
  data: unknown,
): CreateTravelRequestResult {
  const detail = normalizeTravelRequestDetail(data);
  if (!detail) {
    throw new Error('Invalid travel request response from server.');
  }
  return detail;
}
