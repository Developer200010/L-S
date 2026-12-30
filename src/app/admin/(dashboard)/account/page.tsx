import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/parts";
import { ActionForm } from "@/components/ui/action-form";
import { Field } from "@/components/ui/fields";
import { IconLabel } from "@/components/ui/icon";
import { changePassword } from "@/server/actions/admin";
import { requireUser } from "@/server/services/auth";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <PageTitle icon="user" title="My account" />
      <section className="panel max-w-xl">
        <p className="mb-6">
          <strong className="block">{user.name}</strong>
          {user.email}
        </p>
        <h2 className="mb-5 text-xl sm:text-2xl">
          <IconLabel icon="lock">Change password</IconLabel>
        </h2>
        <ActionForm action={changePassword} submitLabel="Change password">
          <Field label="Current password" name="current" icon="lock" type="password" autoComplete="current-password" required />
          <Field label="New password" name="password" icon="lock" type="password" autoComplete="new-password" minLength={12} hint="At least 12 characters" required />
        </ActionForm>
      </section>
    </>
  );
}
