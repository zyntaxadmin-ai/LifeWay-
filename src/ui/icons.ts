// Icons are imported one by one so the bundle only carries the ones in use.
import Bell from 'lucide-react-native/icons/bell';
import Check from 'lucide-react-native/icons/check';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Flag from 'lucide-react-native/icons/flag';
import ListChecks from 'lucide-react-native/icons/list-checks';
import Lock from 'lucide-react-native/icons/lock';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import Settings from 'lucide-react-native/icons/settings';
import Star from 'lucide-react-native/icons/star';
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
  bell: Bell,
  star: Star,
  lock: Lock,
  chevronUp: ChevronUp,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
} as const;

export type IconName = keyof typeof icons;
