"use client";
import { useRef } from "react";

export function MobileMenu({
  links,
  booking,
}: {
  links: [string, string][];
  booking: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <div className="flex lg:hidden">
      <button
        type="button"
        className="menu-button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Menu
      </button>
      <dialog ref={dialog} className="menu" aria-label="Menu">
        <button type="button" className="menu-button self-end" onClick={close}>
          Close
        </button>
        <nav aria-label="Mobile">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={close}>
              {label}
            </a>
          ))}
        </nav>
        <a className="book" href={booking} onClick={close}>
          Book a cut
        </a>
      </dialog>
    </div>
  );
}
