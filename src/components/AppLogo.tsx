import { cn } from "@/lib/utils";

interface AppLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "h-7 w-7 rounded-lg",
  md: "h-9 w-9 rounded-xl",
  lg: "h-12 w-12 rounded-2xl",
};

const iconMap = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

export function AppLogo({ size = "md", className }: AppLogoProps) {
  return (
    <span
      className={cn(
        "relative flex items-center justify-center bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-sm ring-1 ring-primary/30",
        sizeMap[size],
        className
      )}
      aria-label="Momentum"
    >
      <span className="absolute inset-0 rounded-[inherit] bg-gradient-to-tr from-white/20 to-transparent" />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("relative", iconMap[size])}
        aria-hidden="true"
      >
        <path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13l0-8Z" />
      </svg>
    </span>
  );
}