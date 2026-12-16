"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAdminRoute } from "@/components/shop/shared/useAdminRoute";

// Lenis (smooth wheel scroll) + GSAP ek hi clock pe — hero ka frame-scrub isi pe chalta hai.
// Phone pe Lenis touch ko smooth NAHI karta (native scroll hi best lagta hai).
export default function SmoothScroll() {
  const pathname = usePathname();
  // Admin panel mein smooth scroll nahi — Lenis wheel/trackpad pakad leta hai, to drawer / list ke
  // andar ka scroll atak jaata tha (Mac Safari). Wahan seedha browser ka scroll.
  const admin = useAdminRoute();

  // Naya page khule to seedha top se shuru ho (Lenis purani position yaad na rakhe)
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true, force: true });
    ScrollTrigger.refresh();
  }, [pathname]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (admin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      anchors: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    window.__lenis = lenis; // doosre components (jaise story segments) smooth scrollTo kar sakein
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, [admin]);

  return null;
}
