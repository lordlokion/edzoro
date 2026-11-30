"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FilePlus2,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/app/actions";
import { initials } from "@/lib/app/format";

type NavItem = { href: string; label: string; icon: React.ElementType };

const studentNav: NavItem[] = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/classes", label: "Live Classes", icon: Video },
  { href: "/app/teacher", label: "My Teacher", icon: GraduationCap },
  { href: "/app/recordings", label: "Recordings", icon: PlayCircle },
  { href: "/app/homework", label: "Homework", icon: ClipboardList },
  { href: "/app/tests", label: "Tests & Mocks", icon: ClipboardCheck },
  { href: "/app/doubts", label: "Doubt Centre", icon: HelpCircle },
  { href: "/app/library", label: "Resource Library", icon: BookOpen },
  { href: "/app/progress", label: "My Progress", icon: TrendingUp },
  { href: "/app/schedule", label: "My Schedule", icon: CalendarDays },
  { href: "/app/intelligence", label: "Edzoro Intelligence", icon: Sparkles },
  { href: "/app/messages", label: "Messages", icon: MessageSquare },
];

const teacherNav: NavItem[] = [
  { href: "/app/teacher-console", label: "Overview", icon: LayoutDashboard },
  { href: "/app/teacher-console/papers", label: "Question Papers", icon: FilePlus2 },
  { href: "/app/teacher-console/classes", label: "Schedule Class", icon: CalendarDays },
  { href: "/app/teacher-console/homework", label: "Assign Homework", icon: ClipboardList },
  { href: "/app/classes", label: "Live Classes", icon: Video },
  { href: "/app/doubts", label: "Doubts", icon: HelpCircle },
  { href: "/app/library", label: "Resource Library", icon: BookOpen },
  { href: "/app/messages", label: "Messages", icon: MessageSquare },
  { href: "/app/schedule", label: "Schedule", icon: CalendarDays },
];

const adminNav: NavItem[] = [
  { href: "/app/admin", label: "Platform Control", icon: ShieldCheck },
  { href: "/app/admin/library", label: "Resource Library", icon: BookOpen },
  { href: "/app/notifications", label: "Notifications", icon: Bell },
];

export default function AppShell({
  user,
  unread,
  unreadNotifications,
  greetingText,
  dateLabel,
  children,
}: {
  user: { name: string; role: "student" | "teacher" | "admin"; avatarTone: string; grade?: number };
  unread: number;
  unreadNotifications: number;
  greetingText: string;
  dateLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const nav = user.role === "teacher" ? teacherNav : user.role === "admin" ? adminNav : studentNav;

  React.useEffect(() => setOpen(false), [pathname]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f15a29] text-lg font-black text-white">
          e
        </span>
        <div>
          <div className="text-lg font-extrabold leading-none tracking-tight text-[#2d2d2d]">
            EDZORO
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[#999]">
            {user.role === "teacher"
              ? "Mentor workspace"
              : user.role === "admin"
                ? "Admin workspace"
                : "Student portal"}
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/app/dashboard" && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-[#fff5f2] text-[#f15a29]"
                  : "text-[#555] hover:bg-[#f7f7f8] hover:text-[#2d2d2d]",
              )}
            >
              <Icon
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  active ? "text-[#f15a29]" : "text-[#8a8a8a] group-hover:text-[#2d2d2d]",
                )}
              />
              <span className="flex-1">{item.label}</span>
              {item.href === "/app/messages" && unread > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f15a29] px-1.5 text-[11px] font-bold text-white">
                  {unread}
                </span>
              )}
              {item.href === "/app/intelligence" && (
                <span className="rounded-full bg-[#eef0ff] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#5b6cff]">
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#eee] p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-[#faf9f9] p-2.5">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white",
              user.avatarTone,
            )}
          >
            {initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-[#2d2d2d]">{user.name}</div>
            <div className="truncate text-[11px] text-[#999]">
              {user.role === "teacher"
                ? "Math mentor"
                : user.role === "admin"
                  ? "Platform admin"
                  : `Grade ${user.grade ?? "—"} student`}
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-[#999] transition-colors hover:bg-white hover:text-[#f15a29]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
        <Link
          href="/"
          className="mt-2 flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium text-[#999] transition-colors hover:text-[#f15a29]"
        >
          <ArrowLeft className="h-3 w-3" /> Back to edzoro.com
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#faf9f9]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#ececec] bg-white lg:block">
        {sidebar}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#2d2d2d]/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-[#999] hover:bg-[#f5f5f5]"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#ececec] bg-white/85 px-4 py-3 backdrop-blur-md md:px-8">
          <button
            onClick={() => setOpen(true)}
            className="rounded-xl border border-[#eee] p-2 text-[#555] lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-[#2d2d2d] md:text-base">
              {greetingText}, {user.name.split(" ")[0]} 👋
            </div>
            <div className="text-[11px] text-[#999] md:text-xs">{dateLabel}</div>
          </div>
          {user.role === "teacher" && (
            <span className="hidden items-center gap-1.5 rounded-full bg-[#eef0ff] px-3 py-1 text-xs font-semibold text-[#5b6cff] sm:flex">
              <Users className="h-3.5 w-3.5" /> Mentor mode
            </span>
          )}
          {user.role === "admin" && (
            <span className="hidden items-center gap-1.5 rounded-full bg-[#fff5f2] px-3 py-1 text-xs font-semibold text-[#f15a29] sm:flex">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin mode
            </span>
          )}
          <Link
            href="/app/notifications"
            className="relative rounded-xl border border-[#eee] p-2 text-[#555] transition-colors hover:border-[#f15a29]/40 hover:text-[#f15a29]"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadNotifications > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f15a29] px-1 text-[10px] font-bold text-white">
                {unreadNotifications}
              </span>
            )}
          </Link>
          {user.role !== "admin" && (
            <Link
              href="/app/messages"
              className="relative rounded-xl border border-[#eee] p-2 text-[#555] transition-colors hover:border-[#f15a29]/40 hover:text-[#f15a29]"
              aria-label="Messages"
            >
              <MessageSquare className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f15a29] px-1 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </Link>
          )}
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white",
              user.avatarTone,
            )}
          >
            {initials(user.name)}
          </span>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
