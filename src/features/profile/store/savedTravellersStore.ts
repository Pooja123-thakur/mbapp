import { create } from 'zustand';

export type SavedTraveller = {
  id: string;
  firstName: string;
  lastName: string;
  passportNumber: string;
  citizenship: string;
  citizenshipAlpha2: string;
  isPrimary: boolean;
};

type TravellerFormInput = {
  firstName: string;
  lastName: string;
  passportNumber: string;
  citizenship: string;
  citizenshipAlpha2: string;
};

type SavedTravellersStore = {
  travellers: SavedTraveller[];
  addTraveller: (input: TravellerFormInput) => void;
  updateTraveller: (id: string, input: TravellerFormInput) => void;
};

const INITIAL_TRAVELLERS: SavedTraveller[] = [
  {
    id: 'traveller-1',
    firstName: 'Sofía',
    lastName: 'Martina',
    passportNumber: 'Z4829103',
    citizenship: 'Spain',
    citizenshipAlpha2: 'ES',
    isPrimary: true,
  },
];

function createTravellerId() {
  return `traveller-${Date.now()}`;
}

export const useSavedTravellersStore = create<SavedTravellersStore>((set) => ({
  travellers: INITIAL_TRAVELLERS,

  addTraveller: (input) =>
    set((state) => ({
      travellers: [
        ...state.travellers,
        {
          id: createTravellerId(),
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          passportNumber: input.passportNumber.trim(),
          citizenship: input.citizenship.trim(),
          citizenshipAlpha2: input.citizenshipAlpha2,
          isPrimary: state.travellers.length === 0,
        },
      ],
    })),

  updateTraveller: (id, input) =>
    set((state) => ({
      travellers: state.travellers.map((traveller) =>
        traveller.id === id
          ? {
              ...traveller,
              firstName: input.firstName.trim(),
              lastName: input.lastName.trim(),
              passportNumber: input.passportNumber.trim(),
              citizenship: input.citizenship.trim(),
              citizenshipAlpha2: input.citizenshipAlpha2,
            }
          : traveller,
      ),
    })),
}));
