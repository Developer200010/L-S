import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MadeBy } from "@/components/layout/made-by";
import { ActionForm } from "@/components/ui/action-form";
import { Field } from "@/components/ui/fields";
import { Logo } from "@/components/ui/logo";
import { login } from "@/server/actions/admin";
import { getUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getUser()) redirect("/admin");
  return (
    <div className="flex min-h-dvh flex-col items-center px-5 py-8">
      <main className="my-auto w-full max-w-md rounded-md border border-t-4 border-line border-t-crimson bg-white px-6 py-8 shadow-xl shadow-ink/5 sm:px-10 sm:py-10">
        <Link href="/" className="mx-auto block w-fit rounded-md">
          <Logo />
        </Link>
        <h1 className="mt-8 mb-8 text-center text-3xl sm:text-4xl lg:text-4xl">Welcome back</h1>
        <ActionForm action={login} submitLabel="Sign in" submitIcon="signIn" className="grid gap-6 [&_.btn]:w-full">
          <Field label="Email" name="email" icon="mail" type="email" autoComplete="username" required />
          <Field label="Password" name="password" icon="lock" type="password" autoComplete="current-password" required />
        </ActionForm>
      </main>
      <footer className="mt-8 text-base text-slate">
        <MadeBy />
      </footer>
    </div>
  );
}
