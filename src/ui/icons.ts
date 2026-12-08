// Icons are imported one by one so the bundle only carries the ones in use.
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ClipboardCheck from 'lucide-react-native/icons/clipboard-check';
import CopyPlus from 'lucide-react-native/icons/copy-plus';
import Database from 'lucide-react-native/icons/database';
import Delete from 'lucide-react-native/icons/delete';
import FingerprintPattern from 'lucide-react-native/icons/fingerprint-pattern';
import Flame from 'lucide-react-native/icons/flame';
import Info from 'lucide-react-native/icons/info';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Trophy from 'lucide-react-native/icons/trophy';
import Wind from 'lucide-react-native/icons/wind';
import Zap from 'lucide-react-native/icons/zap';
import Moon from 'lucide-react-native/icons/moon';
import Sunrise from 'lucide-react-native/icons/sunrise';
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
  arrowRight: ArrowRight,
  calendar: CalendarDays,
  clipboard: ClipboardCheck,
  copy: CopyPlus,
  database: Database,
  delete: Delete,
  fingerprint: FingerprintPattern,
  flame: Flame,
  info: Info,
  pause: Pause,
  play: Play,
  shield: ShieldCheck,
  sliders: SlidersHorizontal,
  sparkles: Sparkles,
  trophy: Trophy,
  wind: Wind,
  zap: Zap,
  moon: Moon,
  sun: Sunrise,
} as const;

export type IconName = keyof typeof icons;
