"use client";

import { useEffect, useState } from "react";

type NavItem = { id: string; title: string; n: string };

/** Sommaire collant : met en avant le guide en cours de lecture. */
export function GuideNav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
    );

    const nodes = items
      .map((i) => document.getElementById(i.id))
      .filter((n): n is HTMLElement => n !== null);
    nodes.forEach((n) => observer.observe(n));

    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Sommaire des guides" className="lg:sticky lg:top-28">
      <p className="hidden lg:block text-[11px] font-mono uppercase tracking-[0.18em] mb-4" style={{ color: "var(--y-ink-3)" }}>
        Sommaire
      </p>

      <ul className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible -mx-5 px-5 lg:mx-0 lg:px-0 pb-1 lg:pb-0">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "true" : undefined}
                className="flex items-center gap-3 rounded-full pl-3 pr-4 h-10 text-sm transition-colors whitespace-nowrap"
                style={{
                  background: isActive ? "var(--y-bg-ink)" : "var(--y-bg-soft)",
                  color: isActive ? "#fff" : "var(--y-ink-2)",
                }}
              >
                <span className="text-[11px] font-mono" style={{ color: isActive ? "var(--y-lime)" : "var(--y-ink-4)" }}>
                  {item.n}
                </span>
                {item.title}
              </a>
            </li>
          );
        })}
        <li className="shrink-0 lg:mt-3">
          <a
            href="#modeles"
            className="flex items-center gap-2 rounded-full px-4 h-10 text-sm font-medium whitespace-nowrap"
            style={{ background: "var(--y-lime)", color: "var(--y-lime-ink)" }}
          >
            Modèles gratuits
          </a>
        </li>
      </ul>
    </nav>
  );
}
