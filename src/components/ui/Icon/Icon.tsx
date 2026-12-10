import type { LucideIcon } from "lucide-react";

import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Command,
  Copy,
  Edit,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Hash,
  Image,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  Leaf,
  Link,
  List,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  Monitor,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  Sparkles,
  Sun,
  Trash,
  TriangleAlert,
  Undo2,
  Upload,
  UserRound,
  Users,
  X,
} from "lucide-react";

export type IconName =
  | "dashboard"
  | "blog"
  | "posts"
  | "new-post"
  | "media"
  | "analytics"
  | "users"
  | "settings"
  | "upload"
  | "plus"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "more"
  | "more-horizontal"
  | "activity"
  | "user"
  | "mail"
  | "key"
  | "check-circle"
  | "arrow-right"
  | "arrow-left"
  | "arrow-up"
  | "eye"
  | "eye-off"
  | "lock"
  | "book-open"
  | "menu"
  | "search"
  | "x"
  | "leaf"
  | "link"
  | "clock"
  | "save"
  | "send"
  | "file-text"
  | "image"
  | "sparkles"
  | "check"
  | "logout"
  | "rotate-ccw"
  | "pencil"
  | "arrow-up-right"
  | "triangle-alert"
  | "trash"
  | "edit"
  | "sun"
  | "moon"
  | "monitor"
  | "command"
  | "copy"
  | "external-link"
  | "grid"
  | "list"
  | "hash"
  | "undo"
  | "redo";

const icons: Record<IconName, LucideIcon> = {
  dashboard: LayoutDashboard,
  blog: BookOpen,
  posts: FileText,
  "new-post": FileText,
  media: Image,
  analytics: BarChart3,
  users: Users,
  settings: Settings,
  upload: Upload,
  plus: Plus,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  more: MoreHorizontal,
  "more-horizontal": MoreHorizontal,
  activity: Activity,
  user: UserRound,
  mail: Mail,
  key: KeyRound,
  "check-circle": CheckCircle2,
  "arrow-right": ArrowRight,
  "arrow-left": ArrowLeft,
  "arrow-up": ArrowUp,
  eye: Eye,
  "eye-off": EyeOff,
  lock: LockKeyhole,
  "book-open": BookOpen,
  menu: Menu,
  search: Search,
  x: X,
  leaf: Leaf,
  link: Link,
  clock: Clock3,
  save: Save,
  send: Send,
  "file-text": FileText,
  image: Image,
  sparkles: Sparkles,
  check: Check,
  logout: LogOut,
  "rotate-ccw": RotateCcw,
  pencil: Pencil,
  "arrow-up-right": ArrowUpRight,
  "triangle-alert": TriangleAlert,
  trash: Trash,
  edit: Edit,
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
  command: Command,
  copy: Copy,
  "external-link": ExternalLink,
  grid: LayoutGrid,
  list: List,
  hash: Hash,
  undo: Undo2,
  redo: Redo2,
};

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Icon({
  name,
  size = 18,
  strokeWidth = 1.8,
  className,
}: IconProps) {
  const LucideIcon = icons[name];

  return (
    <LucideIcon
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
    />
  );
}

export default Icon;
