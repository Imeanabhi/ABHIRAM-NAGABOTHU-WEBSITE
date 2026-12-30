"use client";

import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useState } from "react";

const LABELS = { idle: "Copy email", copied: "Copied", failed: "Couldn't copy" };

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<keyof typeof LABELS>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2500);
  }

  return (
    <>
      <button type="button" onClick={copy} className="btn min-w-44">
        {state === "copied" ? <IconCheck aria-hidden size={20} /> : <IconCopy aria-hidden size={20} />}
        {LABELS[state]}
      </button>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : LABELS[state]}
      </span>
    </>
  );
}
