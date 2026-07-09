export type TravelRequestPayload = {
  num_travelers?: number | null;
  num_adults?: number | null;
  num_children_under_12?: number | null;
  num_children_12_plus?: number | null;
  num_infants?: number | null;
  request_source?: string | null;
  has_flight?: boolean;
  has_hotel?: boolean;
  has_insurance?: boolean;
  has_visa?: boolean;
  has_holiday_package?: boolean;
  customer_notes?: string | null;
  currency?: string;
  urgency?: string | null;
  reservation_urgency?: string | null;
  package_type?: string | null;
  flight_details?: Record<string, unknown> | null;
  hotel_details?: Record<string, unknown> | null;
  insurance_details?: Record<string, unknown> | null;
  visa_details?: Record<string, unknown> | null;
  holiday_package_details?: Record<string, unknown> | null;
  general_information?: Record<string, unknown> | null;
  travelers_details?: Record<string, unknown>[] | null;
  coupon_code?: string | null;
  selected_schengen_countries?: string[] | null;
};

export type PricePreviewResult = {
  grossTotal: number;
  loyaltyDiscount: number;
  couponDiscount: number;
  netTotal: number;
  currency: string;
  couponValid: boolean | null;
  couponMessage: string | null;
  urgencyFee: number;
};

export type TravelRequestSummary = {
  requestId: number;
  requestCode: string | null;
  status: string;
  paymentStatus: string;
  documentStatus: string;
  totalPrice: number | null;
  amountDue: number;
  currency: string;
  hasVisa: boolean;
  hasFlight: boolean;
  hasHotel: boolean;
  hasInsurance: boolean;
  visaDetails: Record<string, unknown> | null;
  generalInformation: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
};

export type TravelRequestListResult = {
  data: TravelRequestSummary[];
  total: number;
  offset: number;
  limit: number;
};

export type TravelRequestDetail = TravelRequestSummary & {
  travelers: Record<string, unknown>[];
  payments?: Record<string, unknown>[];
  documents?: Record<string, unknown>[];
};

export type CreateTravelRequestResult = TravelRequestDetail;
