"use client";
import { useEffect, useState } from "react";

/** Phone booking bar. Steps aside whenever another way to book is on screen. */
export function BookBar({ href }: { href: string }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const seen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) seen.add(entry.target);
        else seen.delete(entry.target);
      setHidden(seen.size > 0);
    });
    document
      .querySelectorAll(".hero-actions, #book, .closing, .site-footer")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="book-bar" data-hidden={hidden || undefined}>
      <a className="book" href={href}>
        Book a cut
      </a>
    </div>
  );
}
