import type { ReactNode } from "react";

interface SplitLayoutProps {
  children: ReactNode;
  /** The narrow column; below the main one on a small screen */
  aside: ReactNode;
}

/** The main part of a page with a narrow column beside it */
export function SplitLayout({ children, aside }: SplitLayoutProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
      <div className="flex min-w-0 flex-col gap-5">{aside}</div>
    </div>
  );
}
