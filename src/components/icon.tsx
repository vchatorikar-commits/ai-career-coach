import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import type { IconName } from '../../supabase/functions/generate-career-plan/contract';
// Each icon is imported on its own so the app does not load all 1,600.
import HouseIcon from 'lucide-react-native/icons/house';
import UtensilsIcon from 'lucide-react-native/icons/utensils';
import CoffeeIcon from 'lucide-react-native/icons/coffee';
import BackpackIcon from 'lucide-react-native/icons/backpack';
import BookOpenIcon from 'lucide-react-native/icons/book-open';
import ToyBrickIcon from 'lucide-react-native/icons/toy-brick';
import SproutIcon from 'lucide-react-native/icons/sprout';
import BikeIcon from 'lucide-react-native/icons/bike';
import CarIcon from 'lucide-react-native/icons/car';
import UserIcon from 'lucide-react-native/icons/user';
import UsersIcon from 'lucide-react-native/icons/users';
import BabyIcon from 'lucide-react-native/icons/baby';
import HandHelpingIcon from 'lucide-react-native/icons/hand-helping';
import MessageCircleIcon from 'lucide-react-native/icons/message-circle';
import SmartphoneIcon from 'lucide-react-native/icons/smartphone';
import LaptopIcon from 'lucide-react-native/icons/laptop';
import MailIcon from 'lucide-react-native/icons/mail';
import CalendarIcon from 'lucide-react-native/icons/calendar';
import ClockIcon from 'lucide-react-native/icons/clock';
import ListChecksIcon from 'lucide-react-native/icons/list-checks';
import FileTextIcon from 'lucide-react-native/icons/file-text';
import FolderIcon from 'lucide-react-native/icons/folder';
import ChartColumnIcon from 'lucide-react-native/icons/chart-column';
import TrendingUpIcon from 'lucide-react-native/icons/trending-up';
import WalletIcon from 'lucide-react-native/icons/wallet';
import StoreIcon from 'lucide-react-native/icons/store';
import ShoppingBagIcon from 'lucide-react-native/icons/shopping-bag';
import PackageIcon from 'lucide-react-native/icons/package';
import TruckIcon from 'lucide-react-native/icons/truck';
import WrenchIcon from 'lucide-react-native/icons/wrench';
import HammerIcon from 'lucide-react-native/icons/hammer';
import BrushCleaningIcon from 'lucide-react-native/icons/brush-cleaning';
import StethoscopeIcon from 'lucide-react-native/icons/stethoscope';
import SearchIcon from 'lucide-react-native/icons/search';
import PencilIcon from 'lucide-react-native/icons/pencil';
import KeyboardIcon from 'lucide-react-native/icons/keyboard';
import SparklesIcon from 'lucide-react-native/icons/sparkles';
import LightbulbIcon from 'lucide-react-native/icons/lightbulb';
import CircleQuestionMarkIcon from 'lucide-react-native/icons/circle-question-mark';
import CircleCheckIcon from 'lucide-react-native/icons/circle-check';
import TriangleAlertIcon from 'lucide-react-native/icons/triangle-alert';
import LockIcon from 'lucide-react-native/icons/lock';
import HeartIcon from 'lucide-react-native/icons/heart';
import SmileIcon from 'lucide-react-native/icons/smile';
import FrownIcon from 'lucide-react-native/icons/frown';
import StarIcon from 'lucide-react-native/icons/star';
import TargetIcon from 'lucide-react-native/icons/target';
import RepeatIcon from 'lucide-react-native/icons/repeat';
import ScaleIcon from 'lucide-react-native/icons/scale';
import RulerIcon from 'lucide-react-native/icons/ruler';
import MegaphoneIcon from 'lucide-react-native/icons/megaphone';
import CameraIcon from 'lucide-react-native/icons/camera';
import MusicIcon from 'lucide-react-native/icons/music';
import GiftIcon from 'lucide-react-native/icons/gift';
import EyeIcon from 'lucide-react-native/icons/eye';
import RouteIcon from 'lucide-react-native/icons/route';
import TrophyIcon from 'lucide-react-native/icons/trophy';
import DumbbellIcon from 'lucide-react-native/icons/dumbbell';
import FootprintsIcon from 'lucide-react-native/icons/footprints';
import ArrowRightIcon from 'lucide-react-native/icons/arrow-right';
import ArrowDownIcon from 'lucide-react-native/icons/arrow-down';
import ArrowUpIcon from 'lucide-react-native/icons/arrow-up';
import ChevronLeftIcon from 'lucide-react-native/icons/chevron-left';
import XIcon from 'lucide-react-native/icons/x';
import MessageCircleMoreIcon from 'lucide-react-native/icons/message-circle-more';
import HandIcon from 'lucide-react-native/icons/hand';

const icons = {
  home: HouseIcon,
  food: UtensilsIcon,
  coffee: CoffeeIcon,
  bag: BackpackIcon,
  book: BookOpenIcon,
  toy: ToyBrickIcon,
  plant: SproutIcon,
  bike: BikeIcon,
  car: CarIcon,
  person: UserIcon,
  people: UsersIcon,
  child: BabyIcon,
  help: HandHelpingIcon,
  talk: MessageCircleIcon,
  phone: SmartphoneIcon,
  computer: LaptopIcon,
  email: MailIcon,
  calendar: CalendarIcon,
  clock: ClockIcon,
  list: ListChecksIcon,
  page: FileTextIcon,
  folder: FolderIcon,
  chart: ChartColumnIcon,
  growth: TrendingUpIcon,
  money: WalletIcon,
  shop: StoreIcon,
  shopping: ShoppingBagIcon,
  box: PackageIcon,
  truck: TruckIcon,
  tools: WrenchIcon,
  build: HammerIcon,
  clean: BrushCleaningIcon,
  health: StethoscopeIcon,
  search: SearchIcon,
  write: PencilIcon,
  type: KeyboardIcon,
  ai: SparklesIcon,
  idea: LightbulbIcon,
  question: CircleQuestionMarkIcon,
  check: CircleCheckIcon,
  warning: TriangleAlertIcon,
  lock: LockIcon,
  heart: HeartIcon,
  happy: SmileIcon,
  tired: FrownIcon,
  star: StarIcon,
  target: TargetIcon,
  repeat: RepeatIcon,
  compare: ScaleIcon,
  measure: RulerIcon,
  share: MegaphoneIcon,
  camera: CameraIcon,
  music: MusicIcon,
  gift: GiftIcon,
  look: EyeIcon,
  path: RouteIcon,
  win: TrophyIcon,
  practice: DumbbellIcon,
  steps: FootprintsIcon,
  next: ArrowRightIcon,
  down: ArrowDownIcon,
  up: ArrowUpIcon,
  back: ChevronLeftIcon,
  close: XIcon,
  chat: MessageCircleMoreIcon,
  hand: HandIcon,
} satisfies Record<IconName, LucideIcon> & Record<string, LucideIcon>;

export type AppIcon = keyof typeof icons;

export function Icon({ name, size = 22, color = '#111111', strokeWidth = 1.75 }: { name: AppIcon; size?: number; color?: string; strokeWidth?: number }) {
  const Drawing = icons[name] ?? icons.star;
  return <Drawing size={size} color={color} strokeWidth={strokeWidth} />;
}

const tints = [['#EEF0FF', '#4048B8'], ['#FFF3E2', '#A85B06'], ['#E8F6EE', '#1C7A49'], ['#FCECF1', '#B03060']];

export function IconTile({ name, tint = 0, size = 46 }: { name: AppIcon; tint?: number; size?: number }) {
  const [background, color] = tints[tint % tints.length];
  return <View style={{ width: size, height: size, borderRadius: size * .3, backgroundColor: background, alignItems: 'center', justifyContent: 'center' }}><Icon name={name} size={Math.round(size * .48)} color={color} /></View>;
}
