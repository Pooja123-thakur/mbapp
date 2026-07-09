export type VisaCategory =
  | 'tourist'
  | 'business'
  | 'student'
  | 'transit'
  | 'work';

export type TravelPurpose = 'tourism' | 'business' | 'study' | 'transit';

export type GeneralFaqs = {
  general_information?: string[];
  eligibility_and_requirements?: string[];
  application_process?: string[];
  entry_and_exit_regulations?: string[];
  status_tracking?: string[];
};

export type PopularAttraction = {
  icon: string;
  title: string;
  tip: string;
  image_url?: string | null;
};

export type VisaDetailsResponse = {
  country?: string;
  country_code?: string;
  is_schengen_country?: boolean;
  video_url?: string | null;
  general_faqs?: GeneralFaqs;
  description?: string | null;
  approval_rate?: number | null;
  approval_source?: string | null;
  popular_attractions?: PopularAttraction[];
  countries_covered?: { code: string; name: string }[];
  service_benefits?: string[];
  service_fee?: number | null;
  application_steps?: VisaApplicationStepResponse[] | null;
};

export type VisaApplicationStepResponse = {
  title: string;
  headline: string;
  detail?: string | null;
  bullets?: string[];
  tip?: string | null;
};

export type VisaInfoItem = {
  title: string;
  value: string;
};

export type VisaRuleCheckResponse = {
  origin_country: string;
  origin_country_code: string;
  destination_country: string;
  destination_country_code: string;
  visa_required: boolean;
  visa_type: string | null;
  max_stay_days: number | null;
  validity_days: number | null;
  processing_days_min: number | null;
  processing_days_max: number | null;
  visa_fee: number | null;
  fee_currency: string | null;
  required_documents: string[];
  biometrics_required: boolean;
  appointment_required: boolean;
  entry_type: string | null;
  rule_found: boolean;
  approval_rate?: number | null;
  approval_source?: string | null;
  application_steps?: VisaApplicationStepResponse[] | null;
  visa_info?: VisaInfoItem[] | null;
};

export type VisaCenterResponse = {
  id: number;
  name: string;
  city: string;
  address?: string | null;
  available_dates_count: number;
  earliest_date?: string | null;
};

export type VisaAppointmentCalendarResponse = {
  available_dates: string[];
  periods_by_date?: Record<
    string,
    { morning?: number; afternoon?: number }
  > | null;
};
