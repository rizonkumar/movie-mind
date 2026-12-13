import {
  Bookmark02Icon,
  Film02Icon,
  FireIcon,
  Home11Icon,
  Tv02Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@/components/ui/Icon';

export interface NavItem {
  to: string;
  label: string;
  icon: IconSvgElement;
  /** Shown in the phone tab bar (five at most). */
  mobile: boolean;
}

export const NAV_BROWSE: NavItem[] = [
  { to: '/', label: 'Home', icon: Home11Icon, mobile: true },
  { to: '/trending', label: 'Trending', icon: FireIcon, mobile: false },
  { to: '/movies', label: 'Movies', icon: Film02Icon, mobile: true },
  { to: '/tv', label: 'Series', icon: Tv02Icon, mobile: true },
  { to: '/people', label: 'People', icon: UserGroupIcon, mobile: true },
];

export const NAV_LIBRARY: NavItem = { to: '/library', label: 'Library', icon: Bookmark02Icon, mobile: true };
