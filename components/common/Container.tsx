import { cn } from "@/lib/utils";

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * The frame of every page. It takes the full width beside the menu and sets the
 * space between the parts, so pages add no margins or widths of their own.
 */
export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-5 px-4 py-5 sm:px-6 lg:py-6",
        className
      )}
    >
      {children}
    </div>
  );
}
