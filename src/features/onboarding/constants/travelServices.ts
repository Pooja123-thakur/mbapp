export type TravelPackageDeal = {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  icon: 'airplane' | 'bed' | 'shield';
};

export const TRAVEL_SERVICE_PRICES = {
  completePackage: 95,
  flight: 50,
  hotel: 20,
  insurance: 25,
} as const;

export const PACKAGE_DEALS: TravelPackageDeal[] = [
  {
    id: 'flight-hotel',
    title: 'Flight + Hotel Package',
    subtitle: 'Flight + Hotel',
    price: 70,
    icon: 'airplane',
  },
  {
    id: 'hotel-insurance',
    title: 'Hotel + Insurance Package',
    subtitle: 'Hotel + Insurance',
    price: 45,
    icon: 'bed',
  },
  {
    id: 'flight-insurance',
    title: 'Flight + Insurance Package',
    subtitle: 'Flight + Insurance',
    price: 75,
    icon: 'airplane',
  },
];

export const SLOT_SEARCH_PRICE = 170;

export function calculateOrderTotal(
  services: {
    completePackage: boolean;
    flight: boolean;
    hotel: boolean;
    insurance: boolean;
    packageDealId: string | null;
  },
  travellerCount: number,
  options?: {
    includeSlotSearch?: boolean;
  },
) {
  const multiplier = Math.max(travellerCount, 1);
  const includeSlotSearch = options?.includeSlotSearch ?? true;
  let total = includeSlotSearch ? SLOT_SEARCH_PRICE : 0;

  if (services.completePackage) {
    total += TRAVEL_SERVICE_PRICES.completePackage * multiplier;
  } else if (services.packageDealId) {
    const deal = PACKAGE_DEALS.find(
      (item) => item.id === services.packageDealId,
    );
    if (deal) {
      total += deal.price * multiplier;
    }
  } else if (services.flight) {
    total += TRAVEL_SERVICE_PRICES.flight * multiplier;
  } else if (services.hotel) {
    total += TRAVEL_SERVICE_PRICES.hotel * multiplier;
  } else if (services.insurance) {
    total += TRAVEL_SERVICE_PRICES.insurance * multiplier;
  }

  return total;
}

export type OrderBreakdownLine = {
  label: string;
  amount: number | 'free';
};

export function getOrderBreakdown(
  services: {
    completePackage: boolean;
    flight: boolean;
    hotel: boolean;
    insurance: boolean;
    packageDealId: string | null;
  },
  travellerCount: number,
  options?: {
    includeSlotSearch?: boolean;
  },
): OrderBreakdownLine[] {
  const multiplier = Math.max(travellerCount, 1);
  const includeSlotSearch = options?.includeSlotSearch ?? true;
  const lines: OrderBreakdownLine[] = includeSlotSearch
    ? [{ label: 'Slot Search Service', amount: SLOT_SEARCH_PRICE }]
    : [];

  if (services.completePackage) {
    lines.push({
      label: 'Complete Travel Package',
      amount: TRAVEL_SERVICE_PRICES.completePackage * multiplier,
    });
  } else if (services.packageDealId) {
    const deal = PACKAGE_DEALS.find(
      (item) => item.id === services.packageDealId,
    );
    if (deal) {
      lines.push({ label: deal.title, amount: deal.price * multiplier });
    }
  } else if (services.flight) {
    lines.push({
      label: 'Flight Reservation',
      amount: TRAVEL_SERVICE_PRICES.flight * multiplier,
    });
  } else if (services.hotel) {
    lines.push({
      label: 'Hotel Confirmation',
      amount: TRAVEL_SERVICE_PRICES.hotel * multiplier,
    });
  } else if (services.insurance) {
    lines.push({
      label: 'Travel Insurance',
      amount: TRAVEL_SERVICE_PRICES.insurance * multiplier,
    });
  }

  lines.push({ label: 'Document Delivery', amount: 'free' });
  return lines;
}
