import type { TextStyle, ViewStyle } from 'react-native';

export type ColorTokens = {
  background: string;
  backgroundAlt: string;
  surface: string;
  border: string;
  divider: string;
  primary: string;
  primaryPressed: string;
  primaryTint: string;
  onPrimary: string;
  text: string;
  textSecondary: string;
  textCaption: string;
  slipFill: string;
  slipText: string;
  backdrop: string;
  transparent: string;
};

export const lightColors: ColorTokens = {
  background: '#FFFFFF',
  backgroundAlt: '#F5F8FC',
  surface: '#FFFFFF',
  border: '#E3E9F1',
  divider: '#EAEFF6',
  primary: '#2F6FDE',
  primaryPressed: '#2A63C7',
  primaryTint: '#E8F0FD',
  onPrimary: '#FFFFFF',
  text: '#1E2A3B',
  textSecondary: '#5F6B7C',
  textCaption: '#6E7A8C',
  slipFill: '#DCE3EE',
  slipText: '#6B7A90',
  backdrop: '#1E2A3B',
  transparent: 'transparent',
};

export const darkColors: ColorTokens = {
  background: '#121826',
  backgroundAlt: '#1A2233',
  surface: '#1A2233',
  border: '#2A3447',
  divider: '#232C3F',
  primary: '#2F6FDE',
  primaryPressed: '#2A63C7',
  primaryTint: '#1E2C4A',
  onPrimary: '#FFFFFF',
  text: '#E6EBF3',
  textSecondary: '#A3AFC2',
  textCaption: '#8E9BB0',
  slipFill: '#2B3548',
  slipText: '#93A1B8',
  backdrop: '#000000',
  transparent: 'transparent',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
} as const;

export const screenPadding = spacing.md;

export const radius = {
  bar: 2,
  card: 12,
  large: 16,
  pill: 999,
} as const;

export const size = {
  touchTarget: 48,
  buttonLarge: 56,
  addButton: 56,
  listRow: 56,
  tabBar: 64,
  hairline: 1,
  iconSmall: 20,
  icon: 24,
  iconStroke: 1.5,
  progressBar: 4,
  tickCircle: 24,
  tickStroke: 1.5,
  checkStroke: 2,
  toggleWidth: 48,
  toggleHeight: 28,
  toggleThumb: 20,
  toggleInset: 4,
  calendarDay: 40,
  ring: 96,
  ringStroke: 6,
  chartHeight: 120,
  chartLine: 2,
  chartBarRatio: 0.56,
  chartAxisWidth: 24,
  sheetHandle: 32,
  weekDay: 56,
  stepperValue: 40,
  noteField: 80,
  dialogMaxWidth: 360,
  /** Sideways travel that counts as a swipe to another week. */
  swipeDistance: 48,
} as const;

export const opacity = {
  completed: 0.5,
  disabled: 0.4,
  pressed: 0.7,
  backdrop: 0.4,
} as const;

export const motion = {
  fade: 150,
  check: 180,
  progress: 200,
  sheet: 180,
} as const;

/** The most a text size may grow with the system font setting. */
export const maxFontScale = 1.3;

export const shadow: ViewStyle = {
  boxShadow: '0px 1px 2px rgba(30, 42, 59, 0.06)',
};

export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type TextVariant =
  | 'screenTitle'
  | 'sectionHeading'
  | 'body'
  | 'secondary'
  | 'caption'
  | 'numberLarge'
  | 'numberMedium';

export const typography: Record<TextVariant, TextStyle> = {
  screenTitle: { fontFamily: fontFamily.semiBold, fontSize: 28, lineHeight: 34 },
  sectionHeading: { fontFamily: fontFamily.semiBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  secondary: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  numberLarge: { fontFamily: fontFamily.bold, fontSize: 48, lineHeight: 56 },
  numberMedium: { fontFamily: fontFamily.bold, fontSize: 24, lineHeight: 32 },
};

export const textColorForVariant: Record<TextVariant, keyof ColorTokens> = {
  screenTitle: 'text',
  sectionHeading: 'text',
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
