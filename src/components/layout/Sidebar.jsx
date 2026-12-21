
import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import {
  LayoutDashboard,
  BookOpen,
  Network,
  MessageSquareText,
  Wrench,
  ChartNoAxesColumnIncreasing,
  GraduationCap,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Learning", path: "/learning", icon: BookOpen },
  { name: "Networking", path: "/networking", icon: Network },
  { name: "Interview Q&A", path: "/interview", icon: MessageSquareText },
  { name: "Troubleshooting", path: "/troubleshooting", icon: Wrench },
  { name: "My Progress", path: "/progress", icon: ChartNoAxesColumnIncreasing },
];

const Sidebar = ({ isOpen = false, onClose }) => {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-[10002] bg-slate-950/50 lg:hidden"
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-[10003] flex h-dvh w-64 flex-col bg-sidebar text-white transition-transform duration-200 lg:z-40 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >

      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-sidebar-border px-5">
        <GraduationCap size={28} className="text-sidebar-muted" />

        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold tracking-wide">
            NetLearn Hub
          </h3>
          <p className="text-xs text-sidebar-muted">
            Learn. Practice. Grow.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="rounded-lg p-2 text-sidebar-text hover:bg-sidebar-hover lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-4 py-6">

        {/* <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-sidebar-muted">
          Main Menu
        </p> */}

        {menuItems?.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-active text-white shadow-sm"
                    : "text-sidebar-text hover:bg-sidebar-hover"
                }`
              }
            >
              <Icon size={19} />
              {item?.name || ''}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-4">
        <p className="text-xs text-sidebar-muted">
          Networking Learning Platform
        </p>
        <p className="mt-1 text-sm font-medium text-white">
          Version 1.0.0
        </p>
      </div>
      </aside>
    </>
  );
};

export default Sidebar;
