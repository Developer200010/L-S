import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { ActionForm } from "@/components/ui/action-form";
import { PersonFields } from "@/components/ui/fields";
import { Icon, IconLabel, IconList, type IconName } from "@/components/ui/icon";
import { PAYMENT_METHODS } from "@/lib/site";
import { submitPayment } from "@/server/actions/public";
import { getContent, photo } from "@/server/services/content";

export const metadata: Metadata = {
  title: "Pay your processing fee",
  description: "Pay the tax processing fee by Zelle, Venmo, Cash App, PayPal, cash, check or money order.",
  alternates: { canonical: "/pay" },
};

const METHOD_ICONS: Record<(typeof PAYMENT_METHODS)[number]["id"], IconName> = {
  zelle: "mobile",
  venmo: "mobile",
  cashapp: "mobile",
  paypal: "mobile",
  "navy-federal": "bank",
  cash: "cash",
  check: "receipt",
  invoice: "mail",
};

export default async function PayPage() {
  const content = await getContent();
  return (
    <>
      <PageHero
        title={[`Pay your $${content.processingFee}`, "processing fee"]}
        intro="Due before we file your return electronically. If you are only filing back taxes, you do not need to pay it."
        image={photo(content, "online-payment")}
      />
      <section className="band">
        <div className="wrap grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <ActionForm action={submitPayment} submitLabel="Show me how to pay" submitIcon="card" className="relative grid gap-8" replaceOnSuccess>
            <div className="grid gap-5">
              <PersonFields />
            </div>
            <fieldset>
              <legend className="label mb-3">How would you like to pay?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {PAYMENT_METHODS.map((method) => (
                  <label key={method.id} className="choice">
                    <input type="radio" name="method" value={method.id} required />
                    <span className="font-semibold">{method.name}</span>
                    <Icon name={METHOD_ICONS[method.id]} className="mt-0.5 ml-auto size-6 text-crimson" />
                  </label>
                ))}
              </div>
            </fieldset>
          </ActionForm>
          <aside className="self-start rounded-md bg-sand p-7">
            <h2 className="text-xl sm:text-2xl">
              <IconLabel icon="info" onSand>
                Good to know
              </IconLabel>
            </h2>
            <IconList
              className="mt-5"
              items={[
                "Your reference number helps us match your payment to you",
                "If your return is rejected because of missing forms or information, the fee is due again to resend it",
                "Consultations are paid separately, after your appointment",
              ]}
            />
          </aside>
        </div>
      </section>
    </>
  );
}
