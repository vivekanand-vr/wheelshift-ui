import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const typographyVariants = cva("text-foreground", {
  variants: {
    // One scale for the whole app. Pages take their titles from PageHeader and
    // SectionCard, which use the same steps.
    variant: {
      h1: "text-3xl font-semibold tracking-tight",
      h2: "text-2xl font-semibold tracking-tight",
      h3: "text-xl font-semibold tracking-tight",
      h4: "text-lg font-semibold tracking-tight",
      h5: "text-base font-semibold",
      h6: "text-sm font-semibold",
      p: "text-sm leading-6",
      lead: "text-lg text-muted-foreground",
      large: "text-lg font-semibold",
      small: "text-sm font-medium leading-none",
      extraSmall: "text-xs font-medium",
      muted: "text-sm text-muted-foreground",
      blockquote: "border-l-2 pl-6 italic",
      code: "rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm",
      list: "ml-6 list-disc text-sm [&>li]:mt-2",
    },
  },
  defaultVariants: {
    variant: "p",
  },
});

const defaultElementMap: Record<
  NonNullable<TypographyProps["variant"]>,
  React.ElementType
> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  p: "p",
  lead: "p",
  large: "div",
  small: "small",
  extraSmall: "small",
  muted: "p",
  blockquote: "blockquote",
  code: "code",
  list: "ul",
};

export interface TypographyProps
  extends
    React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: React.ElementType;
}

const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ className, variant, as, ...props }, ref) => {
    const Comp = as || defaultElementMap[variant || "p"];
    return (
      <Comp
        className={cn(typographyVariants({ variant }), className)}
        ref={ref}
        {...props}
      />
    );
  }
);

Typography.displayName = "Typography";

export { Typography, typographyVariants };
