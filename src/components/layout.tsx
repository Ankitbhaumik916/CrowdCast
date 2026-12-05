import { useEffect, type ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { LinkButton, Logo } from "./ui";

/** Scrolls to #hash targets after route changes, and to the top otherwise. */
export function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const NAV = [
  { to: "/#how", label: "How it works" },
  { to: "/#simulation", label: "Simulation" },
  { to: "/#sources", label: "Sources" },
  { to: "/#faq", label: "FAQ" },
];

export function MarketingLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-line bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <Logo />
          <nav aria-label="Main" className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[15px]">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="hidden text-ink hover:text-brand sm:inline">
                {n.label}
              </Link>
            ))}
            <LinkButton to="/new">Request access</LinkButton>
          </nav>
        </div>
      </header>
      <Outlet />
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-8 text-sm text-mute">
          <div>Crowdcast. Directional decision support for market entry in India.</div>
          <div className="flex flex-wrap gap-5">
            <span>About</span>
            <span>Methodology</span>
            <span>Privacy</span>
            <span>Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function AppLayout() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3.5">
          <Logo />
          <div className="flex items-center gap-5 text-sm text-mute">
            <span className="rounded border border-dashed border-line px-2 py-0.5">Demo data</span>
            <Link to="/new" className="hover:text-brand">New rehearsal</Link>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}

export function PageContainer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main className={`mx-auto max-w-6xl px-6 py-8 ${className}`}>{children}</main>;
}
