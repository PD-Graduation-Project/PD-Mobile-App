export const QUESTIONNAIRE_QUESTIONS = [
  { id: 'Q01', text: 'Do you experience trembling or shaking in your hands, fingers, or chin?' },
  { id: 'Q02', text: 'Has your handwriting become smaller or more cramped over time?' },
  { id: 'Q03', text: 'Do you notice a loss of smell or a reduced ability to detect odors?' },
  {
    id: 'Q04',
    text: 'Do you have trouble sleeping, such as acting out dreams or kicking during sleep?',
  },
  { id: 'Q05', text: 'Do you experience stiffness in your body, arms, or legs?' },
  { id: 'Q06', text: 'Do you have constipation or other digestive issues?' },
  { id: 'Q07', text: 'Has your voice become softer or more hoarse?' },
  { id: 'Q08', text: 'Do you feel dizzy or faint when standing up?' },
  { id: 'Q09', text: 'Do you stoop, lean, or hunch over when standing or walking?' },
  { id: 'Q10', text: 'Do you experience a masked face (lack of facial expression)?' },
  { id: 'Q11', text: 'Do you have difficulty with balance or walking?' },
  { id: 'Q12', text: 'Do you experience slowness of movement (bradykinesia)?' },
  { id: 'Q13', text: 'Do you have trouble buttoning clothes or performing fine motor tasks?' },
  { id: 'Q14', text: 'Do you experience muscle cramps or dystonia?' },
  { id: 'Q15', text: 'Do you have excessive sweating unrelated to exercise?' },
  { id: 'Q16', text: 'Do you experience urinary urgency or frequency?' },
  { id: 'Q17', text: 'Do you feel anxious or depressed more than usual?' },
  { id: 'Q18', text: 'Do you have difficulty concentrating or with memory?' },
  { id: 'Q19', text: 'Do you experience fatigue or lack of energy?' },
  { id: 'Q20', text: 'Do you have trouble chewing or swallowing food?' },
  { id: 'Q21', text: 'Do you experience drooling or excess saliva?' },
  { id: 'Q22', text: 'Do you have skin changes such as oily skin or dandruff?' },
  { id: 'Q23', text: 'Do you experience double vision or blurred vision?' },
  { id: 'Q24', text: 'Do you have restless legs or an urge to move your legs?' },
  { id: 'Q25', text: 'Do you experience unexplained weight changes?' },
  { id: 'Q26', text: "Has anyone in your family been diagnosed with Parkinson's Disease?" },
  { id: 'Q27', text: 'Do you feel your movements are slower than they used to be?' },
  { id: 'Q28', text: 'Do you have difficulty turning in bed or getting out of a chair?' },
] as const;

export interface WelcomeSlide {
  id: string;
  title: string;
  description: string;
  bullets: string[];
  icon: string;
}

export const WELCOME_SLIDES: WelcomeSlide[] = [
  {
    id: 'slide-1',
    title: 'Welcome to PD Detection',
    description:
      "A clinical-grade tool to help monitor and assess Parkinson's Disease risk through simple tests.",
    bullets: ['Three types of tests', 'AI-powered analysis', 'Track progress over time'],
    icon: 'Activity',
  },
  {
    id: 'slide-2',
    title: 'How It Works',
    description: 'Complete three quick assessments to get your risk profile.',
    bullets: [
      'Spiral Drawing — tests motor control',
      'Voice Analysis — detects vocal changes',
      'Tremor Measurement — measures hand stability',
    ],
    icon: 'ClipboardList',
  },
  {
    id: 'slide-3',
    title: 'Your Privacy Matters',
    description:
      'Your health data is encrypted and stored securely. We never share your information with third parties.',
    bullets: ['End-to-end encryption', 'HIPAA compliant storage', 'You control your data'],
    icon: 'Shield',
  },
];
