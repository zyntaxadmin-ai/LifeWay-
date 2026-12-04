import { icons, type IconName } from '../icons';
import { size as sizes, type ColorTokens } from '../theme';
import { useTheme } from '../useTheme';

type IconProps = {
  name: IconName;
  size?: typeof sizes.iconSmall | typeof sizes.icon;
  color?: keyof ColorTokens;
};

export function Icon({ name, size = sizes.icon, color = 'text' }: IconProps) {
  const { colors } = useTheme();
  const Glyph = icons[name];
  return <Glyph size={size} strokeWidth={sizes.iconStroke} color={colors[color]} />;
}
