export const buttonStyles = {
  base: "group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.97] disabled:opacity-50",
  primary: "bg-amber text-on-amber hover:bg-amber-hover",
  secondary: "border border-line-strong bg-card text-text hover:border-amber/40 hover:bg-hover",
  ghost: "text-text-2 hover:text-text hover:bg-hover",
} as const;
