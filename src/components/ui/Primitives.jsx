import { motion as Motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";

export function BrandLogo({ light = false, size = "md" }) {
  const iconSize = size === "sm" ? "w-8 h-8" : "w-9 h-9";
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center transition-colors ${
          light
            ? "bg-white/15 border border-white/25 text-white"
            : "bg-forest text-ivory shadow-sm"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-5 h-5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <polygon
            points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"
            fill={light ? "#E58A54" : "#E58A54"}
            stroke={light ? "#FAF9F6" : "#FAF9F6"}
            strokeWidth="1.2"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-serif text-xl font-bold tracking-tight ${
            light ? "text-white" : "text-forest"
          }`}
        >
          Safarnama
        </span>
        <span
          className={`text-[10px] uppercase tracking-[0.2em] font-medium mt-0.5 ${
            light ? "text-white/70" : "text-muted"
          }`}
        >
          AI Travel Studio
        </span>
      </div>
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  iconRight,
  ...props
}) {
  const variants = {
    primary:
      "bg-forest text-ivory hover:bg-forest-dark shadow-soft hover:shadow-editorial border border-transparent",
    accent:
      "bg-sunset text-white hover:bg-sunset-dark shadow-soft hover:shadow-editorial border border-transparent",
    secondary:
      "bg-white text-charcoal border border-ivory-stone hover:border-forest/40 hover:bg-ivory-warm",
    ghost:
      "bg-transparent text-charcoal hover:bg-ivory-warm border border-transparent",
    light:
      "bg-ivory text-forest hover:bg-white shadow-soft border border-transparent",
  };

  const sizes = {
    sm: "px-4 py-2 text-xs rounded-full",
    md: "px-6 py-3 text-sm rounded-full",
    lg: "px-8 py-3.5 text-sm md:text-base rounded-full",
  };

  return (
    <Motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
      {iconRight}
    </Motion.button>
  );
}

export function SectionHeader({ eyebrow, title, subtitle, align = "left", action }) {
  return (
    <div
      className={`flex flex-col ${
        align === "center"
          ? "items-center text-center max-w-2xl mx-auto"
          : "md:flex-row md:items-end justify-between gap-6"
      } mb-10 md:mb-12`}
    >
      <div>
        {eyebrow && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sunset mb-3">
            <span className="w-5 h-[1.5px] bg-sunset inline-block" />
            {eyebrow}
          </div>
        )}
        <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.65rem] font-semibold text-charcoal leading-[1.15]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-muted text-base md:text-lg mt-3 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EditorialCard({ children, className = "", onClick }) {
  return (
    <Motion.div
      whileHover={onClick ? { y: -4 } : undefined}
      transition={{ duration: 0.25, ease: "easeOut" }}
      onClick={onClick}
      className={`bg-white rounded-2xl border border-ivory-stone shadow-card overflow-hidden ${
        onClick ? "cursor-pointer hover:shadow-editorial transition-shadow" : ""
      } ${className}`}
    >
      {children}
    </Motion.div>
  );
}

export function PageShell({ children, className = "" }) {
  return (
    <Motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`min-h-screen bg-ivory text-charcoal flex flex-col ${className}`}
    >
      {children}
    </Motion.div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  const IconComp = icon || Compass;
  return (
    <div className="bg-white rounded-3xl border border-ivory-stone p-12 text-center max-w-lg mx-auto shadow-soft">
      <div className="w-16 h-16 rounded-2xl bg-forest-tint text-forest flex items-center justify-center mx-auto mb-5">
        <IconComp className="w-7 h-7" />
      </div>
      <h3 className="font-serif text-2xl font-semibold text-charcoal mb-2">{title}</h3>
      <p className="text-muted text-sm leading-relaxed mb-7">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} iconRight={<ArrowRight className="w-4 h-4" />}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
