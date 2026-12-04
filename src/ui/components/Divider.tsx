import { View } from 'react-native';

import { size } from '../theme';
import { useTheme } from '../useTheme';

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: size.hairline, backgroundColor: colors.divider }} />;
}
