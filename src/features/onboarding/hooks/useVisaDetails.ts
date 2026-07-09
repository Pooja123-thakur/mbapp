import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import {
  checkVisaRule,
  getVisaDetailsByCountry,
  listVisaCenters,
} from '@/api/services/visaDetails';
import type { Country } from '@/features/onboarding/types/country';
import type { VisaCategory } from '@/features/onboarding/types/visaDetails';
import {
  formatApplicationModeLabel,
  formatEarliestAppointmentLabel,
  formatPriceLabel,
  formatProcessingTimeLabel,
  formatStayDurationLabel,
  formatTravelInsuranceLabel,
  formatVisaTypeLabel,
  resolveRulesOriginCountry,
  resolveWhyVisitDescription,
} from '@/features/onboarding/utils/visaDetailsFormatters';

type UseVisaDetailsParams = {
  destinationCountry: Country | null;
  originCountry: Country | null;
  residenceCountry: Country | null;
  visaCategory: VisaCategory;
  /** Category for destination marketing content (Why Visit, attractions). Defaults to visaCategory. */
  visaContentCategory?: VisaCategory;
  enabled?: boolean;
};

export function useVisaDetails({
  destinationCountry,
  originCountry,
  residenceCountry,
  visaCategory,
  visaContentCategory = visaCategory,
  enabled = true,
}: UseVisaDetailsParams) {
  const destinationName = destinationCountry?.name?.trim() ?? null;
  const originName = resolveRulesOriginCountry(originCountry, residenceCountry);
  const canFetch = enabled && Boolean(destinationName);

  const detailsQuery = useQuery({
    queryKey: ['visa', 'details', destinationName, visaContentCategory],
    queryFn: () =>
      getVisaDetailsByCountry({
        country: destinationName!,
        visaCategory: visaContentCategory,
      }),
    enabled: canFetch,
    staleTime: 0,
    gcTime: 1000 * 60 * 5,
    retry: 1,
    refetchOnMount: 'always',
  });

  const rulesQuery = useQuery({
    queryKey: ['visa', 'rules', originName, destinationName, visaCategory],
    queryFn: () =>
      checkVisaRule({
        originCountry: originName,
        destinationCountry: destinationName!,
        visaCategory,
      }),
    enabled: canFetch,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const destinationCode = rulesQuery.data?.destination_country_code ?? null;
  const residencyCode =
    residenceCountry?.alpha2 ?? rulesQuery.data?.origin_country_code ?? 'IN';

  const centersQuery = useQuery({
    queryKey: ['visa', 'centers', destinationCode, residencyCode, visaCategory],
    queryFn: () =>
      listVisaCenters(destinationCode!, residencyCode, visaCategory),
    enabled: canFetch && Boolean(destinationCode),
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });

  const visaDetails = detailsQuery.data ?? null;
  const visaRule = rulesQuery.data ?? null;
  const isSchengenDestination = Boolean(visaDetails?.is_schengen_country);
  const whyVisitDescription = resolveWhyVisitDescription(visaDetails);

  const content = useMemo(() => {
    const visaInfo = visaRule?.visa_info ?? [];
    const processingTime =
      rulesQuery.isPending && !visaRule
        ? '—'
        : formatProcessingTimeLabel(visaRule, visaInfo, isSchengenDestination);

    return {
      whyVisitDescription,
      processingTime,
      priceLabel: formatPriceLabel(visaRule, visaDetails),
      earliestAppointment: formatEarliestAppointmentLabel(centersQuery.data),
      stayDuration: formatStayDurationLabel(
        visaRule,
        visaInfo,
        isSchengenDestination,
      ),
      visaType: formatVisaTypeLabel(visaRule, visaInfo),
      travelInsurance: formatTravelInsuranceLabel(visaRule),
      applicationMode: formatApplicationModeLabel(visaRule),
      popularAttractions: visaDetails?.popular_attractions ?? [],
      applicationSteps:
        visaRule?.application_steps ?? visaDetails?.application_steps ?? [],
    };
  }, [
    centersQuery.data,
    isSchengenDestination,
    rulesQuery.isPending,
    visaDetails,
    visaRule,
    whyVisitDescription,
  ]);

  const isDetailsLoading = detailsQuery.isPending;
  const isDetailsError = detailsQuery.isError;
  const isLoading = isDetailsLoading || rulesQuery.isLoading;
  const isError = isDetailsError && !visaDetails;
  const error = detailsQuery.error ?? rulesQuery.error ?? centersQuery.error;

  return {
    visaDetails,
    visaRule,
    centers: centersQuery.data ?? [],
    content,
    isDetailsLoading,
    isDetailsError,
    isLoading,
    isError,
    error,
    refetch: async () => {
      await Promise.all([
        detailsQuery.refetch(),
        rulesQuery.refetch(),
        centersQuery.refetch(),
      ]);
    },
  };
}
