import { titleSize } from "@/lib/title";

/** The page's h1. Its length sets its size, so short and long titles both fill the row. */
export function PageTitle({ children, className = "" }: { children: string; className?: string }) {
  return (
    <h1 className={`page-title ${className}`} style={titleSize(children)}>
      {children}
    </h1>
  );
}
