import Svg, { Path } from 'react-native-svg';

import { size } from '@/ui/theme';
import { useTheme } from '@/ui/useTheme';

/** Rank 1: a plain hexagon with one chevron. The other nine arrive with the Rank screen. */
export function WarriorEmblem() {
  const { colors } = useTheme();
  return (
    <Svg width={size.emblem} height={size.emblem} viewBox="0 0 120 120">
      <Path
        d="M60 8 L105 34 L105 86 L60 112 L15 86 L15 34 Z"
        fill={colors.deepTrack}
        stroke={colors.onPrimary}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Path
        d="M36 70 L60 48 L84 70"
        fill="none"
        stroke={colors.onPrimary}
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
