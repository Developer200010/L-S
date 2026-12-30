import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageTitle } from "@/components/admin/parts";
import { SubNav, type SubNavTab } from "@/components/admin/sub-nav";
import { ActionForm } from "@/components/ui/action-form";
import { Field, Select, TextArea } from "@/components/ui/fields";
import { IconLabel, type IconName } from "@/components/ui/icon";
import { DAY_NAMES, PHOTO_IDS, PHOTOS } from "@/lib/site";
import { formatHour } from "@/lib/time";
import {
  saveAboutText,
  saveContact,
  saveFormsList,
  saveHomeText,
  saveHours,
  saveLetterText,
  savePaymentAccounts,
  savePrices,
  saveShareFile,
  uploadLetter,
  uploadPhoto,
} from "@/server/actions/admin";
import { requireUser } from "@/server/services/auth";
import { getContent } from "@/server/services/content";

export const metadata: Metadata = { title: "Edit website" };

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6);

function Section({ title, icon, children }: { title: string; icon: IconName; children: ReactNode }) {
  return (
    <section className="panel">
      <h2 className="mb-5 text-xl sm:text-2xl">
        <IconLabel icon={icon}>{title}</IconLabel>
      </h2>
      {children}
    </section>
  );
}

const Cards = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto grid max-w-4xl gap-6">{children}</div>
);

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  await requireUser();
  const [{ view }, c] = await Promise.all([searchParams, getContent()]);

  const tabs: SubNavTab[] = [
    {
      id: "contact",
      label: "Contact and hours",
      icon: "clock",
      content: (
        <Cards>
          <Section icon="phone" title="Contact details">
            <ActionForm action={saveContact} submitLabel="Save contact details">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Business phone" name="phone" icon="phone" defaultValue={c.phone} required />
                <Field label="Public email (optional)" name="contactEmail" icon="mail" type="email" defaultValue={c.contactEmail} />
              </div>
              <Field label="Office address" name="address" icon="pin" defaultValue={c.address} required />
            </ActionForm>
          </Section>
          <Section icon="clock" title="Office hours">
            <ActionForm action={saveHours} submitLabel="Save hours">
              {DAY_NAMES.map((name, day) => (
                <fieldset key={name} className="grid grid-cols-2 gap-3 sm:grid-cols-[8rem_1fr_1fr] sm:items-end">
                  <legend className="sr-only">{name}</legend>
                  <strong className="col-span-2 sm:col-span-1 sm:pb-3">{name}</strong>
                  <Select label="Opens" name={`open-${day}`} defaultValue={c.hours[day].open ?? ""}>
                    <option value="">Closed</option>
                    {HOURS.slice(0, -1).map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </Select>
                  <Select label="Closes" name={`close-${day}`} defaultValue={c.hours[day].close ?? ""}>
                    <option value="">Closed</option>
                    {HOURS.slice(1).map((h) => (
                      <option key={h} value={h}>
                        {formatHour(h)}
                      </option>
                    ))}
                  </Select>
                </fieldset>
              ))}
            </ActionForm>
          </Section>
        </Cards>
      ),
    },
    {
      id: "prices",
      label: "Prices and payments",
      icon: "card",
      content: (
        <Cards>
          <Section icon="tag" title="Prices">
            <ActionForm action={savePrices} submitLabel="Save prices">
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Consultation from ($)" name="consultationPrice" type="number" min={0} step="0.01" defaultValue={c.consultationPrice} required />
                <Field label="Business from ($)" name="businessPrice" type="number" min={0} step="0.01" defaultValue={c.businessPrice} required />
                <Field label="Processing fee ($)" name="processingFee" type="number" min={0} step="0.01" defaultValue={c.processingFee} required />
              </div>
            </ActionForm>
          </Section>
          <Section icon="card" title="Payment accounts">
            <ActionForm action={savePaymentAccounts} submitLabel="Save payment accounts">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Zelle" name="zelle" defaultValue={c.zelle} />
                <Field label="Venmo" name="venmo" defaultValue={c.venmo} />
                <Field label="Cash App" name="cashapp" defaultValue={c.cashapp} />
                <Field label="PayPal" name="paypal" defaultValue={c.paypal} />
              </div>
            </ActionForm>
          </Section>
        </Cards>
      ),
    },
    {
      id: "pages",
      label: "Page text",
      icon: "layout",
      content: (
        <Cards>
          <Section icon="home" title="Home page">
            <ActionForm action={saveHomeText} submitLabel="Save home page">
              <Field label="Home page headline" name="heroTitle" defaultValue={c.heroTitle} required />
              <TextArea label="Home page introduction" name="heroText" defaultValue={c.heroText} maxLength={500} required />
            </ActionForm>
          </Section>
          <Section icon="people" title="About page">
            <ActionForm action={saveAboutText} submitLabel="Save About page">
              <TextArea label="About story" name="aboutStory" defaultValue={c.aboutStory} rows={9} required hint="Leave a blank line between paragraphs." />
              <TextArea label="Note of gratitude" name="gratitude" defaultValue={c.gratitude} rows={6} required />
            </ActionForm>
          </Section>
        </Cards>
      ),
    },
    {
      id: "documents",
      label: "Documents",
      icon: "checklist",
      content: (
        <Cards>
          <Section icon="checklist" title="What to bring">
            <ActionForm action={saveFormsList} submitLabel="Save list">
              <TextArea label="What to bring" name="formsList" defaultValue={c.formsList} rows={14} required hint="One form per line: name | explanation | who needs it. Leave out the last part if everyone needs it. Separate several groups with commas." />
            </ActionForm>
          </Section>
          <Section icon="link" title="ShareFile">
            <ActionForm action={saveShareFile} submitLabel="Save link">
              <Field
                label="ShareFile upload link"
                name="shareFileUrl"
                type="url"
                defaultValue={c.shareFileUrl}
                hint="With a link here, clients go straight to ShareFile. If it is empty, they upload on this website and the files are saved in its database."
              />
            </ActionForm>
          </Section>
        </Cards>
      ),
    },
    {
      id: "letter",
      label: "Yearly letter",
      icon: "mail",
      content: (
        <Cards>
          <Section icon="mail" title="Letter text">
            <ActionForm action={saveLetterText} submitLabel="Save letter">
              <Field label="Letter title" name="letterTitle" defaultValue={c.letterTitle} required />
              <TextArea label="Letter" name="letterBody" defaultValue={c.letterBody} rows={20} required hint="Start a line with ## to make it a heading." />
            </ActionForm>
          </Section>
          <Section icon="file" title="Letter PDF">
            <p className="mb-5">
              <a href={c.letterPdf} className="link" target="_blank" rel="noopener">
                Open the current PDF
              </a>
            </p>
            <ActionForm action={uploadLetter} submitLabel="Replace PDF" submitIcon="upload">
              <Field label="New PDF (up to 4 MB)" name="file" type="file" accept="application/pdf" required />
            </ActionForm>
          </Section>
        </Cards>
      ),
    },
    {
      id: "photos",
      label: "Photos",
      icon: "image",
      content: (
        <Cards>
          <Section icon="image" title="Photos">
            <ActionForm action={uploadPhoto} submitLabel="Replace photo" submitIcon="upload">
              <Select label="Photo to replace" name="photo">
                {PHOTO_IDS.map((id) => (
                  <option key={id} value={id}>
                    {PHOTOS[id].alt}
                  </option>
                ))}
              </Select>
              <Field label="New photo (JPG, PNG or WebP, up to 4 MB)" name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
            </ActionForm>
          </Section>
        </Cards>
      ),
    },
  ];

  return (
    <>
      <PageTitle icon="pencil" title="Edit website" />
      <SubNav label="Edit website" tabs={tabs} initial={view} />
    </>
  );
}
