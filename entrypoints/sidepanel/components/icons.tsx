import ArrowUp from 'lucide-react/icons/arrow-up';
import BookText from 'lucide-react/icons/book-text';
import Check from 'lucide-react/icons/check';
import ChevronDown from 'lucide-react/icons/chevron-down';
import ChevronLeft from 'lucide-react/icons/chevron-left';
import CircleAlert from 'lucide-react/icons/circle-alert';
import Copy from 'lucide-react/icons/copy';
import FileText from 'lucide-react/icons/file-text';
import Library from 'lucide-react/icons/library';
import Plus from 'lucide-react/icons/plus';
import RotateCw from 'lucide-react/icons/rotate-cw';
import Search from 'lucide-react/icons/search';
import Settings from 'lucide-react/icons/settings';
import Sparkles from 'lucide-react/icons/sparkles';
import Square from 'lucide-react/icons/square';
import TextSelect from 'lucide-react/icons/text-select';
import Trash2 from 'lucide-react/icons/trash-2';
import X from 'lucide-react/icons/x';

export {
  ArrowUp as SendIcon,
  BookText as BookIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  ChevronLeft as ChevronLeftIcon,
  CircleAlert as AlertIcon,
  Copy as CopyIcon,
  FileText as FileTextIcon,
  Library as LibraryIcon,
  Plus as PlusIcon,
  RotateCw as RefreshIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Sparkles as SparklesIcon,
  Square as StopIcon,
  TextSelect as TextSelectIcon,
  Trash2 as TrashIcon,
  X as XIcon,
};

type IconProps = {
  className?: string;
};

/**
 * Brand mark: intentionally hand-drawn, not part of the lucide set.
 */
export function LogoMark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor" opacity="0.12" />
      <path
        d="M7.5 9.2h6.2M7.5 12.4h4.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7 16.6c2.2-1.1 4.4-1.7 6.6-1.7 1.3 0 2.5.2 3.4.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.5"
      />
      <circle cx="17.2" cy="8.6" r="1.5" fill="currentColor" />
    </svg>
  );
}
