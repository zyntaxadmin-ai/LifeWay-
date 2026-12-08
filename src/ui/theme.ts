import type { TextStyle, ViewStyle } from 'react-native';

export type ColorTokens = {
  background: string;
  backgroundAlt: string;
  surface: string;
  /** Soft fill of inputs, tracks and unselected chips. */
  field: string;
  /** The outline of an empty tick circle and the track of a switch that is off. */
  control: string;
  border: string;
  divider: string;
  primary: string;
  primaryPressed: string;
  primaryTint: string;
  /** Blue used for text. Passes 4.5:1 on the background, surface and tint. */
  primaryText: string;
  /** Selected days and the hero element of a screen. */
  deep: string;
  onPrimary: string;
  /** Secondary text and the track of a bar, on a deep surface. */
  onDeepMuted: string;
  deepTrack: string;
  /** A control or panel lifted a little off a deep surface. */
  deepRaised: string;
  /** The warm accent of Aura and milestones. Only on deep surfaces or as a fill. */
  aura: string;
  text: string;
  textSecondary: string;
  textCaption: string;
  slipFill: string;
  slipText: string;
  backdrop: string;
  transparent: string;
};

export const lightColors: ColorTokens = {
  background: '#F4F6FB',
  backgroundAlt: '#ECF0F8',
  surface: '#FFFFFF',
  field: '#EEF2FA',
  control: '#8593B3',
  border: '#D5DDEE',
  divider: '#E7ECF6',
  primary: '#2F6FDE',
  primaryPressed: '#285FC2',
  primaryTint: '#E4EDFC',
  primaryText: '#2257BF',
  deep: '#101D45',
  onPrimary: '#FFFFFF',
  onDeepMuted: '#B9C6EA',
  deepTrack: 'rgba(255, 255, 255, 0.16)',
  deepRaised: 'rgba(255, 255, 255, 0.08)',
  aura: '#FFB547',
  text: '#0F1830',
  textSecondary: '#566384',
  textCaption: '#566384',
  slipFill: '#DCE3EE',
  slipText: '#55627A',
  backdrop: '#0B1330',
  transparent: 'transparent',
};

export const darkColors: ColorTokens = {
  background: '#090E1C',
  backgroundAlt: '#1A2440',
  surface: '#121A2E',
  field: '#1A2440',
  control: '#66738F',
  border: '#2A3552',
  divider: '#222C47',
  primary: '#2F6FDE',
  primaryPressed: '#285FC2',
  primaryTint: '#1B2A4F',
  primaryText: '#86AEF5',
  deep: '#152252',
  onPrimary: '#FFFFFF',
  onDeepMuted: '#B9C6EA',
  deepTrack: 'rgba(255, 255, 255, 0.16)',
  deepRaised: 'rgba(255, 255, 255, 0.08)',
  aura: '#FFB547',
  text: '#E8ECF6',
  textSecondary: '#A5B0C8',
  textCaption: '#929EB8',
  slipFill: '#2B3550',
  slipText: '#9AA7C0',
  backdrop: '#000000',
  transparent: 'transparent',
};

/** The Rank screen backdrop, top to bottom. */
export const rankBackdrop = { from: '#0E1B3D', to: '#0A1330' } as const;

/**
 * Colors used only inside the rank emblems. The crimson pair appears in ranks 8
 * to 10 and nowhere else in the app.
 */
export const emblemColors = {
  white: '#FFFFFF',
  ice: '#DCE9FF',
  light: '#8FB3F5',
  mid: '#2D5FD0',
  body: '#1B3A8C',
  navy: '#10224F',
  glass: 'rgba(255, 255, 255, 0.14)',
  crimson: '#C0262F',
  ember: '#E0483C',
} as const;

export type EmblemColor = keyof typeof emblemColors;

/** The gradient of the add button. */
export const rankGradient = { angle: 145, from: '#1B3A8C', to: '#2D5FD0' } as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
} as const;

/** Space between the pieces of a compact row or a stack of cards. */
export const gap = { tight: 6, card: 12 } as const;

export const screenPadding = 20;

export const radius = {
  bar: 4,
  field: 16,
  card: 22,
  large: 28,
  canopy: 36,
  tabBar: 26,
  sheet: 32,
  day: 14,
  pill: 999,
} as const;

export const size = {
  touchTarget: 48,
  /** Visible heights. The touch target around them stays 48. */
  button: 48,
  pill: 38,
  iconButton: 42,
  field: 52,
  addButton: 64,
  listRow: 56,
  tabBar: 68,
  tabBarMaxWidth: 420,
  tabBarMargin: 12,
  tabBarPadding: 6,
  iconTile: 40,
  rail: 48,
  railLine: 2,
  hairline: 1,
  outline: 1.5,
  iconSmall: 20,
  icon: 24,
  iconStroke: 1.5,
  progressBar: 8,
  tickCircle: 28,
  tickStroke: 1.5,
  checkStroke: 2.25,
  toggleWidth: 40,
  toggleHeight: 24,
  toggleThumb: 18,
  toggleInset: 3,
  dayChip: 40,
  calendarDay: 38,
  ring: 96,
  ringStroke: 6,
  chartHeight: 120,
  chartLine: 2,
  chartBarRatio: 0.56,
  chartAxisWidth: 24,
  sheetHandle: 40,
  weekDay: 72,
  stepperValue: 48,
  /** Wide enough for "12:00 PM". */
  timeField: 112,
  noteField: 80,
  emblem: 64,
  pinDot: 16,
  pinKey: 68,
  emblemLarge: 160,
  /** Five fit in a row at 360 wide, beside the screen padding. */
  ladderEmblem: 48,
  breathCircle: 200,
  /** The breathing circle at rest, as a share of its full size. */
  breathRest: 0.6,
  dialogMaxWidth: 360,
  /** Sideways travel that counts as a swipe to another week. */
  swipeDistance: 48,
} as const;

/** Room under a tab screen: the floating bar, its margin and some air. */
export const tabBarClearance = size.tabBar + size.tabBarMargin + spacing.lg;

export const opacity = {
  completed: 0.6,
  disabled: 0.4,
  pressed: 0.7,
  backdrop: 0.4,
} as const;

export const motion = {
  press: 110,
  fade: 160,
  toggle: 200,
  check: 420,
  sheet: 380,
  enter: 440,
  stagger: 55,
  /** How far a card travels as it enters. */
  rise: 18,
  progress: 900,
  draw: 1800,
  /** Entrance delays stop growing after this many cards. */
  staggerLimit: 8,
} as const;

/** Curves are strong ease-outs: quick to answer, soft to land. */
export const easing = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
  sheet: [0.32, 0.72, 0, 1],
} as const;

export const spring = {
  /** Settles without overshoot. */
  settle: { duration: 420, dampingRatio: 1 },
  /** A small, lively overshoot for things the finger just chose. */
  pop: { duration: 460, dampingRatio: 0.7 },
} as const;

export const pressScale = 0.96;

/** The most a text size may grow with the system font setting. */
export const maxFontScale = 1.3;

export const shadow = {
  card: { boxShadow: '0px 1px 2px rgba(15, 24, 48, 0.04), 0px 8px 24px rgba(31, 55, 120, 0.07)' },
  hero: { boxShadow: '0px 14px 32px rgba(16, 29, 69, 0.22)' },
  dock: { boxShadow: '0px 2px 6px rgba(15, 24, 48, 0.08), 0px 14px 34px rgba(15, 24, 48, 0.16)' },
  action: { boxShadow: '0px 10px 24px rgba(47, 111, 222, 0.38)' },
} satisfies Record<string, ViewStyle>;

export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  /** Titles and numbers. */
  display: 'BricolageGrotesque_700Bold',
  displayHeavy: 'BricolageGrotesque_800ExtraBold',
} as const;

export type TextVariant =
  | 'screenTitle'
  | 'sectionHeading'
  | 'taskTitle'
  | 'body'
  | 'secondary'
  | 'caption'
  | 'numberLarge'
  | 'numberMedium';

export const typography: Record<TextVariant, TextStyle> = {
  screenTitle: { fontFamily: fontFamily.displayHeavy, fontSize: 30, lineHeight: 36, letterSpacing: -0.4 },
  sectionHeading: { fontFamily: fontFamily.display, fontSize: 19, lineHeight: 25, letterSpacing: -0.1 },
  taskTitle: { fontFamily: fontFamily.semiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  secondary: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  numberLarge: { fontFamily: fontFamily.displayHeavy, fontSize: 56, lineHeight: 62, letterSpacing: -1 },
  numberMedium: { fontFamily: fontFamily.display, fontSize: 26, lineHeight: 32, letterSpacing: -0.3 },
};

export const textColorForVariant: Record<TextVariant, keyof ColorTokens> = {
  screenTitle: 'text',
  sectionHeading: 'text',
  taskTitle: 'text',
  body: 'text',
  secondary: 'textSecondary',
  caption: 'textCaption',
  numberLarge: 'text',
  numberMedium: 'text',
};

export type Theme = {
  scheme: 'light' | 'dark';
  colors: ColorTokens;
};

export const lightTheme: Theme = { scheme: 'light', colors: lightColors };
export const darkTheme: Theme = { scheme: 'dark', colors: darkColors };
