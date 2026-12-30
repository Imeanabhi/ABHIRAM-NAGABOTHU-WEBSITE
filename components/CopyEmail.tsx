"use client";

import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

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
    <button type="button" onClick={copy} className="btn" aria-live="polite">
      {state === "copied" ? <IconCheck aria-hidden size={20} /> : <IconCopy aria-hidden size={20} />}
      {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy email"}
    </button>
  );
}
