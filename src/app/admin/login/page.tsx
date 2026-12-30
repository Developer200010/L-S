import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ui/action-form";
import { Field } from "@/components/ui/fields";
import { IconLabel } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { login } from "@/server/actions/admin";
import { getUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getUser()) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-dvh w-[min(100%-2.5rem,26rem)] flex-col justify-center py-12">
      <Logo />
      <h1 className="mt-8 mb-6 text-3xl sm:text-3xl lg:text-3xl">
        <IconLabel icon="lock">Staff sign in</IconLabel>
      </h1>
      <ActionForm action={login} submitLabel="Sign in" submitIcon="signIn">
        <Field label="Email" name="email" icon="mail" type="email" autoComplete="username" required />
        <Field label="Password" name="password" icon="lock" type="password" autoComplete="current-password" required />
      </ActionForm>
    </main>
  );
}
