import type { ReactNode } from "react";
import { useAppState } from "../services/storage";
import { useAuth } from "../services/auth";
import { Button } from "./ui";

interface LayoutProps {
  route: string;
  navigate: (route: string) => void;
  children: ReactNode;
}

const navItems = [
  ["dashboard", "Dashboard"],
  ["mock-exams", "Mock Exams"],
  ["practice", "Practice"],
  ["question-bank", "Question Bank"],
  ["analytics", "Analytics"],
  ["settings", "Settings"]
] as const;

export function Layout({ route, navigate, children }: LayoutProps) {
  const { state, actions } = useAppState();
  const { user, logout } = useAuth();
  const activeRoot = route.split("?")[0].split("/")[0] || "dashboard";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <button className="text-left" onClick={() => navigate("dashboard")}>
              <div className="text-base font-bold tracking-normal text-slate-950 dark:text-white">Florida 2-20 Prep</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">General Lines exam simulator</div>
            </button>
            <div className="flex items-center gap-2">
              {user ? (
                <span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:inline">
                  {user}
                </span>
              ) : null}
              <Button
                variant="secondary"
                className="px-3"
                onClick={() => actions.setTheme(state.theme === "dark" ? "light" : "dark")}
              >
                {state.theme === "dark" ? "Light" : "Dark"}
              </Button>
              <Button variant="secondary" className="px-3" onClick={logout}>
                Sign out
              </Button>
            </div>
          </div>
          <nav className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
            {navItems.map(([id, label]) => (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition ${
                  activeRoot === id
                    ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

export function PageHeader({
  title,
  eyebrow,
  description,
  action
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <div className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-sky-300">{eyebrow}</div> : null}
        <h1 className="mt-1 text-2xl font-bold tracking-normal text-slate-950 dark:text-white sm:text-3xl">{title}</h1>
        {description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p> : null}
      </div>
      {action ? <div className="no-print flex shrink-0 gap-2">{action}</div> : null}
    </div>
  );
}
