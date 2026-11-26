"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollToHash() {
  const pathname = usePathname();

  useEffect(() => {
    function scrollToSection() {
      const hash = window.location.hash;

      if (!hash) return;

      const id = hash.replace("#", "");
      const element = document.getElementById(id);

      if (!element) return;

      setTimeout(() => {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
    }

    scrollToSection();

    window.addEventListener("hashchange", scrollToSection);

    return () => {
      window.removeEventListener(
        "hashchange",
        scrollToSection
      );
    };
  }, [pathname]);

  return null;
}
