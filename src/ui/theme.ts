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
  text: string;
  textSecondary: string;
  textCaption: string;
  slipFill: string;
  slipText: string;
  backdrop: string;
  transparent: string;
};

export const lightColors: ColorTokens = {
  background: '#EEF3FB',
  backgroundAlt: '#F1F5FC',
  surface: '#FFFFFF',
  field: '#F1F5FC',
  control: '#8593B3',
  border: '#D6E0F0',
  divider: '#E3EAF6',
  primary: '#2F6FDE',
  primaryPressed: '#2A63C7',
  primaryTint: '#E3ECFC',
  primaryText: '#2A63C7',
  deep: '#1B3A8C',
  onPrimary: '#FFFFFF',
  onDeepMuted: '#C9D6F5',
  deepTrack: 'rgba(255, 255, 255, 0.24)',
  text: '#121C33',
  textSecondary: '#5E6C8B',
  textCaption: '#5E6C8B',
  slipFill: '#DCE3EE',
  slipText: '#6B7A90',
  backdrop: '#121C33',
  transparent: 'transparent',
};

export const darkColors: ColorTokens = {
  background: '#121826',
  backgroundAlt: '#232C3F',
  surface: '#1A2233',
  field: '#232C3F',
  control: '#66738F',
  border: '#2A3447',
  divider: '#2A3447',
  primary: '#2F6FDE',
  primaryPressed: '#2A63C7',
  primaryTint: '#1E2C4A',
  primaryText: '#79A6F0',
  deep: '#1B3A8C',
  onPrimary: '#FFFFFF',
  onDeepMuted: '#C9D6F5',
  deepTrack: 'rgba(255, 255, 255, 0.24)',
  text: '#E6EBF3',
  textSecondary: '#A3AFC2',
  textCaption: '#8E9BB0',
  slipFill: '#2B3548',
  slipText: '#93A1B8',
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

/** The rank card gradient, the only gradient in the app. */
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
  bar: 3,
  field: 14,
  card: 16,
  addButton: 20,
  large: 24,
  tabBar: 24,
  sheet: 28,
  pill: 999,
} as const;

export const size = {
  touchTarget: 48,
  /** Visible heights. The touch target around them stays 48. */
  button: 40,
  pill: 36,
  field: 48,
  addButton: 56,
  listRow: 56,
  tabBar: 64,
  tabBarWidth: 290,
  tabBarMargin: 20,
  tabBarPadding: 6,
  hairline: 1,
  outline: 1.5,
  iconSmall: 20,
  icon: 24,
  iconStroke: 1.5,
  progressBar: 6,
  tickCircle: 26,
  tickStroke: 1.5,
  checkStroke: 2.25,
  toggleWidth: 40,
  toggleHeight: 24,
  toggleThumb: 18,
  toggleInset: 3,
  dayChip: 40,
  calendarDay: 40,
  ring: 96,
  ringStroke: 6,
  chartHeight: 120,
  chartLine: 2,
  chartBarRatio: 0.56,
  chartAxisWidth: 24,
  sheetHandle: 40,
  weekDay: 68,
  stepperValue: 48,
  /** Wide enough for "12:00 PM". */
  timeField: 112,
  noteField: 80,
  emblem: 64,
  pinDot: 16,
  pinKey: 56,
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

/** Room a tab screen leaves at the bottom for the floating bar. */
/** Room under a tab screen: the bar, its margin and the button that rises above it. */
export const tabBarClearance = size.tabBar + size.tabBarMargin + size.addButton / 2 + spacing.md;

export const opacity = {
  completed: 0.6,
  disabled: 0.4,
  pressed: 0.7,
  backdrop: 0.4,
} as const;

export const motion = {
  fade: 150,
  toggle: 180,
  check: 500,
  sheet: 500,
  enter: 500,
  stagger: 60,
  /** How far a card travels as it enters. */
  rise: 12,
  progress: 900,
  /** Entrance delays stop growing after this many cards. */
  staggerLimit: 8,
} as const;

/** The most a text size may grow with the system font setting. */
export const maxFontScale = 1.3;

export const shadow = {
  card: { boxShadow: '0px 1px 2px rgba(18, 28, 51, 0.04), 0px 6px 16px rgba(30, 58, 138, 0.06)' },
  hero: { boxShadow: '0px 12px 28px rgba(27, 58, 140, 0.25)' },
} satisfies Record<string, ViewStyle>;

export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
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
  screenTitle: { fontFamily: fontFamily.bold, fontSize: 28, lineHeight: 34 },
  sectionHeading: { fontFamily: fontFamily.bold, fontSize: 18, lineHeight: 24 },
  taskTitle: { fontFamily: fontFamily.semiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  secondary: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  numberLarge: { fontFamily: fontFamily.bold, fontSize: 48, lineHeight: 56 },
  numberMedium: { fontFamily: fontFamily.bold, fontSize: 24, lineHeight: 32 },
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
