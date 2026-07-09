import type {
  OnboardingTripType,
  StoredSchengenLeg,
} from '@/features/onboarding/store/onboardingStore';
import type {
  AppointmentBooking,
  Traveller,
  TravelServiceSelection,
} from '@/features/onboarding/store/visaApplicationStore';
import type { Country } from '@/features/onboarding/types/country';
import type { TravelPurpose } from '@/features/onboarding/types/visaDetails';
import type { TravelRequestPayload } from '@/features/travel-requests/types/travelRequest';

type BuildTravelRequestPayloadInput = {
  tripType: OnboardingTripType | null;
  destinationCountry: Country | null;
  guideCountry: Country | null;
  travelStart: string | null;
  travelEnd: string | null;
  schengenLegs: StoredSchengenLeg[];
  travelPurpose: TravelPurpose | null;
  appointment: AppointmentBooking | null;
  travellers: Traveller[];
  services: TravelServiceSelection;
};

function mapTravelPurpose(purpose: TravelPurpose | null): string | null {
  if (!purpose) return null;
  if (purpose === 'tourism') return 'tourist';
  if (purpose === 'study') return 'student';
  return purpose;
}

export function buildTravelRequestPayload(
  input: BuildTravelRequestPayloadInput,
): TravelRequestPayload {
  const travellerCount = Math.max(input.travellers.length, 1);
  const selectedCountries = new Set<string>();
  const countryNames: string[] = [];
  const addCountry = (country: Country | null) => {
    if (!country) return;
    selectedCountries.add(country.alpha2);
    countryNames.push(country.name);
  };

  addCountry(input.guideCountry ?? input.destinationCountry);
  input.schengenLegs.forEach((leg) => addCountry(leg.country));

  const completePackage = input.services.completePackage;
  const dealId = input.services.packageDealId;
  const hasFlight =
    completePackage ||
    input.services.flight ||
    dealId === 'flight-hotel' ||
    dealId === 'flight-insurance';
  const hasHotel =
    completePackage ||
    input.services.hotel ||
    dealId === 'flight-hotel' ||
    dealId === 'hotel-insurance';
  const hasInsurance =
    completePackage ||
    input.services.insurance ||
    dealId === 'hotel-insurance' ||
    dealId === 'flight-insurance';
  const hasAnyTravelDocs =
    completePackage ||
    input.services.flight ||
    input.services.hotel ||
    input.services.insurance ||
    dealId != null;

  return {
    request_source: 'mobile',
    currency: 'INR',
    package_type: completePackage ? 'complete_visa' : 'visa_only',
    has_visa: true,
    has_flight: hasFlight,
    has_hotel: hasHotel,
    has_insurance: hasInsurance,
    has_holiday_package: Boolean(dealId),
    num_travelers: travellerCount,
    num_adults: travellerCount,
    num_children_under_12: 0,
    num_children_12_plus: 0,
    num_infants: 0,
    selected_schengen_countries: Array.from(selectedCountries),
    general_information: {
      trip_type: input.tripType ?? 'single',
      purpose_of_travel: mapTravelPurpose(input.travelPurpose),
      destination_country: input.destinationCountry?.name ?? null,
      destination_alpha2: input.destinationCountry?.alpha2 ?? null,
      guide_country: input.guideCountry?.name ?? null,
      guide_country_alpha2: input.guideCountry?.alpha2 ?? null,
      travel_start: input.travelStart,
      travel_end: input.travelEnd,
      appointment_city: input.appointment?.cityName ?? null,
      appointment_date: input.appointment?.dateIso ?? null,
      appointment_time: input.appointment?.timeLabel ?? null,
      countries_display: countryNames,
    },
    visa_details: {
      trip_type: input.tripType ?? 'single',
      destination_country: input.destinationCountry?.name ?? null,
      destination_alpha2: input.destinationCountry?.alpha2 ?? null,
      travel_start: input.travelStart,
      travel_end: input.travelEnd,
      purpose: mapTravelPurpose(input.travelPurpose),
      appointment_city: input.appointment?.cityName ?? null,
      appointment_date: input.appointment?.dateIso ?? null,
      travel_docs_requested: hasAnyTravelDocs
        ? completePackage
          ? 'complete-package'
          : (dealId ??
            (input.services.flight
              ? 'flight'
              : input.services.hotel
                ? 'hotel'
                : input.services.insurance
                  ? 'insurance'
                  : 'none'))
        : 'none',
      schengen_legs: input.schengenLegs.map((leg) => ({
        country: leg.country.name,
        country_alpha2: leg.country.alpha2,
        travel_start: leg.travelStart,
        travel_end: leg.travelEnd,
      })),
    },
    travelers_details:
      input.travellers.length > 0
        ? input.travellers.map((traveller, index) => ({
            first_name: traveller.firstName,
            last_name: traveller.lastName,
            passport_number: traveller.passportNumber,
            nationality: traveller.nationality.name,
            nationality_alpha2: traveller.nationality.alpha2,
            is_primary: traveller.isPrimary || index === 0,
          }))
        : null,
  };
}
