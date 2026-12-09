import { useQueryClient } from "@tanstack/react-query";
import { Link, NavLink, Outlet } from "react-router";
import { useAuthStore } from "@/features/auth/authStore";
import { signOut } from "@/features/auth/session";
import { Button } from "@/shared/components/Button";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-blue-50 text-blue-800" : "text-slate-700 hover:bg-slate-100"}`;

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only rounded-lg bg-white px-3 py-2 font-medium text-blue-800 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
    >
      Skip to content
    </a>
  );
}

export function Layout() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  return (
    <div className="min-h-svh bg-slate-50">
      <SkipLink />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2">
          <Link to="/" className="text-lg font-bold text-blue-700">
            Rozabhyas
          </Link>
          {/* on mobile the nav gets its own row and scrolls sideways */}
          <nav
            aria-label="Main"
            className="order-last -mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto px-4 pb-1 sm:order-none sm:mx-0 sm:w-auto sm:px-0 sm:pb-0"
          >
            {user?.primaryExamId && (
              <>
                <NavLink to="/" end className={navClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/mocks" className={navClass}>
                  Mock tests
                </NavLink>
              </>
            )}
            {user?.role === "admin" && (
              <NavLink to="/admin/questions" className={navClass}>
                Question bank
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {user?.name}
            </span>
            <Button variant="ghost" onClick={() => signOut(queryClient)}>
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-5xl px-4 py-6 outline-none"
      >
        <Outlet />
      </main>
    </div>
  );
}
