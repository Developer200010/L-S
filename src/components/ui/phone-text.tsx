import type { ReactNode } from "react";

/** The full wording on larger screens, and a short version on phones that fits on one line. */
export function PhoneText({ short, children }: { short: string; children: ReactNode }) {
  return (
    <>
      <span className="md:hidden">{short}</span>
      <span className="max-md:hidden">{children}</span>
    </>
  );
}
