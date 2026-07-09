import type { LucideIcon } from 'lucide-react-native';
import { Globe, MailOpen, PhoneCall } from 'lucide-react-native';

export const HELP_ICON_BACKGROUND = '#E1E9FF80';
export const HELP_ICON_COLOR = '#386EFF';

export type HelpContactItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  iconBackgroundColor: string;
  iconColor: string;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const HELP_CONTACT_ITEMS: HelpContactItem[] = [
  {
    id: 'email',
    title: 'Email Support',
    subtitle: 'support@schengenvisaitenary.com',
    icon: MailOpen,
    iconBackgroundColor: HELP_ICON_BACKGROUND,
    iconColor: HELP_ICON_COLOR,
  },
  {
    id: 'call',
    title: 'Call us',
    subtitle: '+91 34543234543234\n(9am - 10pm)',
    icon: PhoneCall,
    iconBackgroundColor: HELP_ICON_BACKGROUND,
    iconColor: HELP_ICON_COLOR,
  },
  {
    id: 'office',
    title: 'Vist our Office',
    subtitle: 'DLF Cyber City Hyderabad',
    icon: Globe,
    iconBackgroundColor: HELP_ICON_BACKGROUND,
    iconColor: HELP_ICON_COLOR,
  },
];

export const HELP_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What services does Skyline offer?',
    answer:
      'Skyline helps you prepare Schengen visa applications, manage documents, track appointments, and receive slot alerts for visa centers.',
  },
  {
    id: 'faq-2',
    question: 'How can I search for properties?',
    answer:
      'Use the Explore tab to browse destinations, filter by visa requirements, and compare entry rules before starting an application.',
  },
  {
    id: 'faq-3',
    question: 'Does Skyline provide legal assistance?',
    answer:
      'We provide document preparation and application guidance. For legal advice, consult a qualified immigration attorney in your jurisdiction.',
  },
  {
    id: 'faq-4',
    question: 'Does Skyline verify listed properties?',
    answer:
      'Yes, all properties undergo a thorough verification process to ensure accuracy, legality, and quality before being listed',
  },
];
