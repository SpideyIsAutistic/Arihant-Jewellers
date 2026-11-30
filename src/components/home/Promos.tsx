"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Slide } from "@/components/home/Slideshow";
import { IconClose } from "@/components/ui/Icons";

const P = (name: string) => `/promo/${name}.webp`;
const slide = (id: string, art: string, title: string, subtitle: string, ctaLabel: string, href: string): Slide => ({
  id,
  title,
  subtitle,
  ctaLabel,
  href,
  image: P(art),
  mobileImage: P(`${art}-m`),
  align: "left",
});

/** Designed hero slides for the services, shown alongside the admin's hero banners. */
export const PROMO_SLIDES = {
  rest: [
    slide("promo-rate", "gold-rate", "Priced at Today's Gold Rate", "Weight × today's rate + making + stones + GST, shown in full on every piece.", "See today's rate", "/gold-rate-today"),
    slide("promo-exchange", "gold-exchange", "What Is Your Old Gold Worth?", "Estimate it at today's rate and get a quote for exchange.", "Estimate value", "/gold-exchange"),
    slide("promo-savings", "savings", "Save Towards Your Next Piece", "Our gold savings scheme. Ask us for this year's terms.", "Learn more", "/pages/gold-savings-scheme"),
  ],
};

/** Hero order: admin banners, then the service slides. */
export function withPromoSlides(hero: Slide[]) {
  return [...hero, ...PROMO_SLIDES.rest];
}

const POPUPS = [
  {
    until: new Date("2027-03-01T00:00:00+05:30").getTime(),
    art: "wedding",
    eyebrow: "Wedding season",
    title: "Shaadi Season at Arihant",
    text: "Bridal sets, mangalsutras and gifts for the wedding season. Tell us the date and what you like, and we'll keep pieces ready for you to try.",
    cta: { label: "See wedding picks", href: "/collections/wedding" },
    alt: { label: "The Bridal Edit", href: "/collections/bridal" },
  },
  {
    until: Infinity,
    art: "gold-exchange",
    eyebrow: "Old gold exchange",
    title: "Turn Old Gold Into Something New",
    text: "Estimate your old gold at today's rate and exchange it towards a new piece.",
    cta: { label: "Estimate value", href: "/gold-exchange" },
    alt: { label: "Gold savings scheme", href: "/pages/gold-savings-scheme" },
  },
];

const SEEN = "aj:promo-seen";

/** Promo pop-up: once per browser session, a few seconds in, never on top of another open panel. */
export function PromoPopup() {
  const [promo, setPromo] = useState<(typeof POPUPS)[number] | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN)) return;
    } catch {}
    const start = Date.now();
    const t = setInterval(() => {
      if (Date.now() - start < 2000 || document.querySelector('[role="dialog"]')) return;
      clearInterval(t);
      setPromo(POPUPS.find((p) => Date.now() < p.until) ?? null);
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {}
    }, 500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!promo) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPromo(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [promo]);

  if (!promo) return null;
  const close = () => setPromo(null);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div aria-hidden className="absolute inset-0 animate-fade-in bg-black/60" onClick={close} />
      <div role="dialog" aria-modal="true" aria-labelledby="promo-popup-title" className="relative grid w-full max-w-[760px] animate-fade-in-up overflow-hidden bg-white sm:grid-cols-[1fr_1.1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={P(promo.art)} alt="" className="h-40 w-full object-cover object-[87%_50%] sm:h-full" />
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <span className="text-[10px] font-medium tracking-[0.2em] text-subtle uppercase sm:text-[11px]">{promo.eyebrow}</span>
          <h2 id="promo-popup-title" className="mt-2 font-serif text-[26px] leading-[1.15] font-light text-ink sm:text-[30px]">
            {promo.title}
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-body2">{promo.text}</p>
          <Link href={promo.cta.href} onClick={close} className="btn mt-6">
            {promo.cta.label}
          </Link>
          <Link href={promo.alt.href} onClick={close} className="mt-4 text-center text-[11px] font-medium tracking-[0.18em] text-subtle uppercase underline underline-offset-4 hover:text-ink">
            {promo.alt.label}
          </Link>
        </div>
        <button type="button" aria-label="Close" onClick={close} className="absolute top-3 right-3 bg-white/90 p-1.5 text-ink hover:text-subtle">
          <IconClose size={18} />
        </button>
      </div>
    </div>
  );
}
