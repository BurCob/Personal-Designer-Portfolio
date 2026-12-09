"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import type { FAQ } from "@/data/faq";

export default function FAQItem({ item }: { item: FAQ }) {
  const [open, setOpen] = useState(false);
  const reactId = useId();
  const panelId = `${reactId}-panel`;
  const buttonId = `${reactId}-button`;

  return (
    <div className={cn("faq-item", open && "is-open")}>
      <button
        id={buttonId}
        type="button"
        className="faq-item__head"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className="faq-item__num">{item.id}</span>
        <span className="faq-item__q">{item.question}</span>
      </button>
      <div
        id={panelId}
        className="faq-item__body"
        role="region"
        aria-labelledby={buttonId}
        inert={!open}
      >
        <p>{item.answer}</p>
      </div>
    </div>
  );
}
