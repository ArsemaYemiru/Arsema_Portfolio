"use client";

import { useState } from "react";
import { cn, copyToClipboard } from "@/lib/utils";
import { useToast } from "./toast";
import { CheckIcon, CopyIcon, MailIcon, PhoneIcon } from "./icons";
import { buttonStyles } from "./button-styles";

type Props = {
  value: string;
  label: string;
  /** What is being copied, used in the toast and accessible label, e.g. "Email". */
  subject: string;
  icon?: "copy" | "mail" | "phone";
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
};

const iconMap = { copy: CopyIcon, mail: MailIcon, phone: PhoneIcon };

export function CopyButton({ value, label, subject, icon = "copy", variant = "secondary", className }: Props) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const Icon = copied ? CheckIcon : iconMap[icon];

  async function handleClick() {
    const ok = await copyToClipboard(value);
    if (ok) {
      toast(`${subject} copied to clipboard`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      toast(`Couldn't copy. ${subject}: ${value}`, "error");
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Copy ${subject.toLowerCase()}: ${value}`}
      className={cn(buttonStyles.base, buttonStyles[variant], className)}
    >
      <Icon className={cn("size-4 shrink-0", copied && "text-current")} />
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
