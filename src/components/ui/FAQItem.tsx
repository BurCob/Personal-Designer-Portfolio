"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { FAQ } from "@/data/faq";

export default function FAQItem({ item }: { item: FAQ }) {
  const [open, setOpen] = useState(false);

  const panelId = `faq-panel-${item.id}`;
  const buttonId = `faq-button-${item.id}`;

  return (
    <div className={cn("faq-item", open && "is-open")}>
      <button
        type="button"
        id={buttonId}
        className="faq-item__head"
        onClick={() => setOpen(!open)}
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
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <p>{item.answer}</p>
      </div>
    </div>
  );
}