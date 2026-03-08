import {
  EyeClosed,
  Brain,
  MoveUp,
  Hand,
  Dumbbell,
  Fingerprint,
  GlassWater,
  Cross,
  HandGrab,
  Focus,
  Footprints,
  type LucideIcon,
} from 'lucide-react-native';

export interface TremorSubtest {
  key: number;
  name: string;
  description: string;
  icon: LucideIcon;
  defaultEnabled: boolean;
}

export const TREMOR_SUBTESTS: TremorSubtest[] = [
  {
    key: 0,
    name: 'Resting eyes closed',
    description: 'Sit comfortably with your eyes closed and hands resting on your lap.',
    icon: EyeClosed,
    defaultEnabled: true,
  },
  {
    key: 1,
    name: 'Resting with serial sevens',
    description: 'Count backwards from 100 by 7 while keeping your hands still.',
    icon: Brain,
    defaultEnabled: true,
  },
  {
    key: 2,
    name: 'Lift and extend arms',
    description: 'Lift both arms and extend them forward at shoulder height.',
    icon: MoveUp,
    defaultEnabled: true,
  },
  {
    key: 3,
    name: 'Arms remain lifted',
    description: 'Keep your arms extended and hold the position steadily.',
    icon: Hand,
    defaultEnabled: true,
  },
  {
    key: 4,
    name: 'Hold one kilogram weight',
    description: 'Hold a one kilogram weight in each hand with arms extended.',
    icon: Dumbbell,
    defaultEnabled: true,
  },
  {
    key: 5,
    name: 'Point index finger',
    description: 'Point your index finger forward and hold it steady.',
    icon: Fingerprint,
    defaultEnabled: true,
  },
  {
    key: 6,
    name: 'Drink from glass',
    description: 'Pick up a glass and bring it to your mouth as if drinking.',
    icon: GlassWater,
    defaultEnabled: true,
  },
  {
    key: 7,
    name: 'Cross and extend arms',
    description: 'Cross your arms over your chest, then extend them outward.',
    icon: Cross,
    defaultEnabled: true,
  },
  {
    key: 8,
    name: 'Touch index fingers together',
    description: 'Bring both index fingers together in front of you.',
    icon: HandGrab,
    defaultEnabled: true,
  },
  {
    key: 9,
    name: 'Tap nose with index finger',
    description: 'Alternately touch your nose with your left and right index finger.',
    icon: Focus,
    defaultEnabled: true,
  },
  {
    key: 10,
    name: 'Entrainment foot stomping',
    description: 'Stomp your foot rhythmically while keeping your hands still.',
    icon: Footprints,
    defaultEnabled: true,
  },
];
