import {
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckSquare,
  LayoutDashboard,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { NavSection } from '../types/study';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  hasAnyData: boolean;
  onRequestClearData: () => void;
  onRequestRestoreSample: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'subjects', label: 'My Subjects', icon: BookOpen },
  { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
  { id: 'schedule', label: 'Study Schedule', icon: CalendarClock },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
];

export function StudyFlowLogo() {
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center shrink-0">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-[#5B4FE9]"
        >
          <path
            d="M4 6.5C4 5.39543 4.89543 4.5 6 4.5H10.5C11.3284 4.5 12 5.17157 12 6V18.5C12 17.6716 11.3284 17 10.5 17H6C4.89543 17 4 17.8954 4 19V6.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M20 6.5C20 5.39543 19.1046 4.5 18 4.5H13.5C12.6716 4.5 12 5.17157 12 6V18.5C12 17.6716 12.6716 17 13.5 17H18C19.1046 17 20 17.8954 20 19V6.5Z"
            stroke="#0284C7"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="text-lg font-bold tracking-tight text-[#0F172A] font-display">
        StudyFlow
      </span>
    </div>
  );
}

export function Sidebar({
  activeSection,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  hasAnyData,
  onRequestClearData,
  onRequestRestoreSample,
}: SidebarProps) {
  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#F1F5F9] shrink-0">
        <StudyFlowLogo />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Primary Navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4FE9] ${
                isActive
                  ? 'bg-[#EEF2FF] text-[#4338CA]'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-[#5B4FE9]' : 'text-[#64748B]'
                }`}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#F1F5F9] space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onRequestRestoreSample();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#334155] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0] transition-colors whitespace-nowrap min-h-[40px]"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#5B4FE9] shrink-0" aria-hidden="true" />
          <span>Load Sample Data</span>
        </button>

        {hasAnyData && (
          <button
            type="button"
            onClick={() => {
              onRequestClearData();
              onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] border border-[#FECACA] transition-colors whitespace-nowrap min-h-[40px]"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Clear All Data</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
