import { cn } from "@/utils/cn";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  ...props
}) {
  const variants = {
    primary: "bg-[#28232d] text-[#faf6f0] hover:bg-[#3d3545] shadow-sm",
    coral: "bg-[#e86d51] text-white hover:bg-[#d85c40] shadow-sm",
    saffron: "bg-[#eab957] text-[#28232d] hover:bg-[#dfac45]",
    outline: "border border-[#28232d]/20 bg-transparent text-[#28232d] hover:bg-[#28232d]/5",
    ghost: "bg-transparent text-[#28232d] hover:bg-[#28232d]/8",
    danger: "bg-red-600 text-white hover:bg-red-700",
    darkOutline: "border border-white/20 bg-transparent text-white hover:bg-white/10",
  };
  const sizes = {
    sm: "h-9 px-3.5 text-xs",
    md: "h-11 px-5 text-sm",
    lg: "h-12 px-7 text-base",
  };
  return (
    <button
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e86d51]",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ className = "", ...props }) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-xl border border-[#28232d]/15 bg-white px-4 text-sm text-[#28232d] placeholder:text-[#28232d]/45 focus:border-[#28232d] focus:outline-none transition-colors",
        className
      )}
      {...props}
    />
  );
}

export function Card({ children, className = "", ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#28232d]/10 bg-white p-6 shadow-xs",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return (
    <div
      className={cn("animate-pulse rounded-xl bg-[#28232d]/10", className)}
      aria-hidden="true"
    />
  );
}

export function StatusBadge({ status }) {
  const styles = {
    PLACED: "bg-[#eab957]/25 text-[#6b4f0b] border-[#eab957]/50",
    RIDER_ASSIGNED: "bg-[#a58dbb]/25 text-[#432d59] border-[#a58dbb]/50",
    PICKED_UP: "bg-[#e86d51]/20 text-[#9c321b] border-[#e86d51]/40",
    OUT_FOR_DELIVERY: "bg-[#514054]/15 text-[#514054] border-[#514054]/30",
    DELIVERED: "bg-[#91a987]/30 text-[#2c4724] border-[#91a987]/60",
    CANCELLED: "bg-red-100 text-red-800 border-red-200",
    online: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    offline: "bg-zinc-500/20 text-zinc-300 border-zinc-500/40",
    busy: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide",
        styles[status] || "bg-[#28232d]/10 text-[#28232d] border-[#28232d]/20"
      )}
    >
      {String(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, description, action = null }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#28232d]/20 bg-white/60 px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#faf6f0] text-[#28232d]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="font-editorial text-2xl text-[#28232d]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[#5a5260]">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
