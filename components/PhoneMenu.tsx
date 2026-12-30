"use client";

import { IconMenu2, IconX } from "@tabler/icons-react";
import { useRef, useState } from "react";

export function PhoneMenu({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="md:hidden"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="phone-menu"
        onClick={() => setOpen(!open)}
        className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"
      >
        {open ? <IconX aria-hidden size={20} /> : <IconMenu2 aria-hidden size={20} />} Menu
      </button>
      <ul
        id="phone-menu"
        hidden={!open}
        className="tone-night absolute inset-x-4 top-16 rounded-panel border border-line p-3"
      >
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-ui px-4 py-3 text-xl font-bold hover:bg-surface"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
