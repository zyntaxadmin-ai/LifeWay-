// Icons are imported one by one so the bundle only carries the ones in use.
import Check from 'lucide-react-native/icons/check';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Flag from 'lucide-react-native/icons/flag';
import ListChecks from 'lucide-react-native/icons/list-checks';
import Lock from 'lucide-react-native/icons/lock';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import Settings from 'lucide-react-native/icons/settings';
import Timer from 'lucide-react-native/icons/timer';
import TrendingUp from 'lucide-react-native/icons/trending-up';

export const icons = {
  routine: ListChecks,
  workout: Dumbbell,
  streak: Flag,
  insights: TrendingUp,
  settings: Settings,
  plus: Plus,
  minus: Minus,
  check: Check,
  timer: Timer,
  lock: Lock,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
} as const;

export type IconName = keyof typeof icons;
