"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useRef, useState, type ReactNode } from "react";
import { LinkIcon } from "@/components/admin/link-icon";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Icon, type IconName } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { logout } from "@/server/actions/admin";
import { useWaitingCounts } from "@/store/hooks";
import type { WaitingCounts } from "@/store/records";

const LINKS: {
  href: string;
  label: string;
  icon: IconName;
  count?: keyof WaitingCounts;
}[] = [
  { href: "/admin", label: "Overview", icon: "overview" },
  { href: "/admin/bookings", label: "Bookings", icon: "calendar" },
  { href: "/admin/clients", label: "Clients", icon: "people" },
  { href: "/admin/payments", label: "Payments", icon: "card", count: "payments" },
  { href: "/admin/documents", label: "Documents", icon: "file", count: "documents" },
  { href: "/admin/messages", label: "Messages", icon: "message", count: "messages" },
  { href: "/admin/reports", label: "Reports", icon: "bars" },
  { href: "/admin/content", label: "Edit website", icon: "pencil" },
];

const ITEM =
  "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left font-medium text-white/85 transition hover:bg-white/10 hover:text-white";

export function AdminShell({
  user,
  counts,
  children,
}: {
  user: { name: string; role: string };
  /** Still loading when the page first shows. */
  counts: Promise<WaitingCounts>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // Storing the path the menu was opened on closes it as soon as the page changes.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  return (
    <div className="text-base lg:pl-64">
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpenOn(null)}
        />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-ink text-white transition-[translate,visibility] duration-200 lg:visible lg:translate-x-0 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-white/15 px-4">
          <Link href="/admin" aria-label="Dashboard overview">
            <Logo light compact />
          </Link>
        </div>

        <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto p-3">
          {LINKS.map(({ href, label, icon, count }) => {
            const current = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={`${ITEM} aria-[current=page]:bg-crimson aria-[current=page]:text-white`}
              >
                <LinkIcon name={icon} />
                <span className="flex-1">{label}</span>
                {count && (
                  <Suspense>
                    <Waiting counts={counts} of={count} />
                  </Suspense>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 space-y-1 border-t border-white/15 p-3">
          <div className="flex items-center gap-3 px-3 py-2">
            <Avatar name={user.name} />
            <p className="min-w-0 leading-tight">
              <strong className="block truncate">{user.name}</strong>
              <span className="text-sm text-white/75 capitalize">{user.role}</span>
            </p>
          </div>
          <SignOut />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-sand lg:hidden"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          <Icon name={open ? "close" : "menu"} />
        </button>

        <Link
          href="/admin/account"
          className="ml-auto flex shrink-0 items-center gap-3 rounded-md p-1.5 transition hover:bg-sand"
        >
          <span className="hidden font-semibold sm:block">My account</span>
          <Avatar name={user.name} />
        </Link>
      </header>

      <main className="mx-auto max-w-[110rem] p-4 max-lg:pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:p-6 lg:p-8">{children}</main>
      <BottomNav admin />
    </div>
  );
}

function Waiting({ counts, of }: { counts: Promise<WaitingCounts>; of: keyof WaitingCounts }) {
  const waiting = useWaitingCounts(use(counts))[of];
  return (
    waiting > 0 && (
      <span className="rounded-full bg-sand px-2 text-sm font-semibold text-crimson">
        {waiting}
        <span className="sr-only"> waiting</span>
      </span>
    )
  );
}

function SignOut() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={ITEM} onClick={() => dialog.current?.showModal()}>
        <Icon name="signOut" />
        Sign out
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="sign-out-title"
        className="pop m-auto w-[min(100%-2.5rem,24rem)] rounded-md bg-white p-6 text-center text-ink backdrop:bg-black/50"
      >
        <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-sand text-crimson">
          <Icon name="signOut" className="size-6" />
        </span>
        <h2 id="sign-out-title" className="text-xl sm:text-2xl">
          Sign out?
        </h2>
        <p className="mt-2">You will need your email and password to sign in again.</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            className="btn btn-line w-full text-crimson"
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" />
            Cancel
          </button>
          <form action={logout}>
            <button className="btn w-full">
              <Icon name="signOut" />
              Sign out
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-crimson text-sm font-semibold text-white"
    >
      {initials}
    </span>
  );
}
