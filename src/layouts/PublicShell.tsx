"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X, Smartphone, Download } from "lucide-react";
import { NexusLogo } from "@/components/brand/NexusLogo";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { publicNav } from "@/config/nav";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-colors duration-base",
          scrolled ? "border-line bg-canvas/88 backdrop-blur-md" : "border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex h-16 max-w-shell items-center gap-6 px-5 sm:px-7 lg:px-10">
          <NexusLogo />

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {publicNav.map((item) =>
              item.children ? (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}
                    aria-expanded={openDropdown === item.label}
                    className="flex h-10 items-center gap-1 rounded-md px-3 text-sm text-ink-secondary transition-colors hover:text-ink"
                  >
                    {item.label}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        openDropdown === item.label && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>
                  <AnimatePresence>
                    {openDropdown === item.label ? (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 top-11 w-[340px] overflow-hidden rounded-lg border border-line bg-surface p-1.5 shadow-lg"
                      >
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block rounded-md px-3 py-2.5 transition-colors hover:bg-subtle"
                          >
                            <span className="block text-sm font-medium text-ink">{child.label}</span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-ink-tertiary">
                              {child.description}
                            </span>
                          </Link>
                        ))}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href ?? "#"}
                  className={cn(
                    "flex h-10 items-center rounded-md px-3 text-sm transition-colors",
                    pathname === item.href ? "text-ink" : "text-ink-secondary hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle className="hidden sm:grid" />
            <a href="/api/download/apk" download="dpdp-nexus.apk" className="hidden md:inline-flex">
              <Button size="sm" variant="secondary" iconLeft={<Smartphone className="h-4 w-4 text-emerald" />}>
                Mobile App (APK)
              </Button>
            </a>
            <Link href={routes.signIn} className="hidden sm:block">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href={routes.scan}>
              <Button size="sm" variant="primary">
                Run Privacy Scan
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="grid h-10 w-10 place-items-center rounded-md text-ink-secondary hover:bg-subtle lg:hidden"
            >
              {menuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
              className="overflow-hidden border-t border-line bg-canvas lg:hidden"
            >
              <nav aria-label="Mobile" className="space-y-1 px-5 py-4">
                {publicNav.flatMap((item) =>
                  item.children
                    ? item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block rounded-md px-3 py-2.5 text-sm text-ink-secondary hover:bg-subtle hover:text-ink"
                        >
                          {child.label}
                        </Link>
                      ))
                    : [
                        <Link
                          key={item.href}
                          href={item.href ?? "#"}
                          className="block rounded-md px-3 py-2.5 text-sm text-ink-secondary hover:bg-subtle hover:text-ink"
                        >
                          {item.label}
                        </Link>,
                      ],
                )}
                <Link
                  href={routes.signIn}
                  className="block rounded-md px-3 py-2.5 text-sm text-ink-secondary hover:bg-subtle hover:text-ink"
                >
                  Sign In
                </Link>
                <a
                  href="/api/download/apk"
                  download="dpdp-nexus.apk"
                  className="flex items-center gap-2 rounded-md bg-emerald/10 px-3 py-2.5 text-sm font-medium text-emerald hover:bg-emerald/20"
                >
                  <Smartphone className="h-4 w-4" />
                  Download Android APK
                </a>
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-line bg-subtle">
        <div className="mx-auto max-w-shell px-5 py-12 sm:px-7 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <NexusLogo />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-secondary">
                {site.description}
              </p>
            </div>
            <FooterColumn
              title="Platform"
              links={[
                { label: "Overview", href: routes.platform },
                { label: "Privacy Intelligence", href: routes.solutionPrivacyIntelligence },
                { label: "Consent", href: routes.solutionConsent },
                { label: "Run a scan", href: routes.scan },
                { label: "Android Mobile App (APK)", href: "/api/download/apk" },
                { label: "Browser Extension (ZIP)", href: "/extension.zip" },
              ]}
            />
            <FooterColumn
              title="Audiences"
              links={[
                { label: "For Organisations", href: routes.solutionOrganisations },
                { label: "For Citizens", href: routes.solutionCitizens },
                { label: "Citizen Mode", href: routes.citizen },
                { label: "Workspace", href: routes.commandCentre },
              ]}
            />
            <FooterColumn
              title="Learn"
              links={[
                { label: "DPDP Explorer", href: routes.publicExplorer },
                { label: "Resources", href: routes.resources },
                { label: "Sign In", href: routes.signIn },
                { label: "Create Account", href: routes.signUp },
              ]}
            />
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <p className="max-w-4xl text-xs leading-relaxed text-ink-tertiary">
              {site.legalDisclaimer} {site.name} is an academic project. {site.stage}. All organisation,
              website, vendor and assessment data shown in this build is fictional demonstration content.
            </p>
            <p className="mt-3 text-xs text-ink-tertiary">
              © {new Date().getFullYear()} {site.name}. Not affiliated with, endorsed by, or
              representative of any government or regulatory authority.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="text-eyebrow">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="text-sm text-ink-secondary transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
