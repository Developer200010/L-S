import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/parts";
import { SubNav, type SubNavTab } from "@/components/admin/sub-nav";
import { ActionForm } from "@/components/ui/action-form";
import { Field, PhoneField, Select, TextArea } from "@/components/ui/fields";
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

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; section?: string }>;
}) {
  await requireUser();
  const [{ view, section }, c] = await Promise.all([searchParams, getContent()]);

  const tabs: SubNavTab[] = [
    {
      id: "contact",
      label: "Contact and hours",
      icon: "clock",
      sections: [
        {
          id: "details",
          label: "Contact details",
          icon: "phone",
          content: (
            <ActionForm action={saveContact} submitLabel="Save contact details">
              <div className="grid gap-5 sm:grid-cols-2">
                <PhoneField label="Business phone" defaultValue={c.phone} />
                <Field label="Public email (optional)" name="contactEmail" icon="mail" type="email" defaultValue={c.contactEmail} />
              </div>
              <Field label="Office address" name="address" icon="pin" defaultValue={c.address} required />
            </ActionForm>
          ),
        },
        {
          id: "hours",
          label: "Office hours",
          icon: "clock",
          content: (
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
          ),
        },
      ],
    },
    {
      id: "prices",
      label: "Prices and payments",
      icon: "card",
      sections: [
        {
          id: "prices",
          label: "Prices",
          icon: "tag",
          content: (
            <ActionForm action={savePrices} submitLabel="Save prices">
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Consultation from ($)" name="consultationPrice" type="number" min={0} step="0.01" defaultValue={c.consultationPrice} required />
                <Field label="Business from ($)" name="businessPrice" type="number" min={0} step="0.01" defaultValue={c.businessPrice} required />
                <Field label="Processing fee ($)" name="processingFee" type="number" min={0} step="0.01" defaultValue={c.processingFee} required />
              </div>
            </ActionForm>
          ),
        },
        {
          id: "accounts",
          label: "Payment accounts",
          icon: "card",
          content: (
            <ActionForm action={savePaymentAccounts} submitLabel="Save payment accounts">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Zelle" name="zelle" defaultValue={c.zelle} />
                <Field label="Venmo" name="venmo" defaultValue={c.venmo} />
                <Field label="Cash App" name="cashapp" defaultValue={c.cashapp} />
                <Field label="PayPal" name="paypal" defaultValue={c.paypal} />
              </div>
            </ActionForm>
          ),
        },
      ],
    },
    {
      id: "pages",
      label: "Page text",
      icon: "layout",
      sections: [
        {
          id: "home",
          label: "Home page",
          icon: "home",
          content: (
            <ActionForm action={saveHomeText} submitLabel="Save home page">
              <Field label="Home page headline" name="heroTitle" defaultValue={c.heroTitle} required />
              <TextArea label="Home page introduction" name="heroText" defaultValue={c.heroText} maxLength={500} required />
            </ActionForm>
          ),
        },
        {
          id: "about",
          label: "About page",
          icon: "people",
          content: (
            <ActionForm action={saveAboutText} submitLabel="Save About page">
              <TextArea label="About story" name="aboutStory" defaultValue={c.aboutStory} rows={9} required hint="Leave a blank line between paragraphs." />
              <TextArea label="Note of gratitude" name="gratitude" defaultValue={c.gratitude} rows={6} required />
            </ActionForm>
          ),
        },
      ],
    },
    {
      id: "documents",
      label: "Documents",
      icon: "checklist",
      sections: [
        {
          id: "checklist",
          label: "What to bring",
          icon: "checklist",
          content: (
            <ActionForm action={saveFormsList} submitLabel="Save list">
              <TextArea label="What to bring" name="formsList" defaultValue={c.formsList} rows={14} required hint="One form per line: name | explanation | who needs it. Leave out the last part if everyone needs it. Separate several groups with commas." />
            </ActionForm>
          ),
        },
        {
          id: "sharefile",
          label: "ShareFile",
          icon: "link",
          content: (
            <ActionForm action={saveShareFile} submitLabel="Save link">
              <Field
                label="ShareFile upload link"
                name="shareFileUrl"
                type="url"
                defaultValue={c.shareFileUrl}
                hint="With a link here, clients go straight to ShareFile. If it is empty, they upload on this website and the files are saved in its database."
              />
            </ActionForm>
          ),
        },
      ],
    },
    {
      id: "letter",
      label: "Yearly letter",
      icon: "mail",
      sections: [
        {
          id: "text",
          label: "Letter text",
          icon: "mail",
          content: (
            <ActionForm action={saveLetterText} submitLabel="Save letter">
              <Field label="Letter title" name="letterTitle" defaultValue={c.letterTitle} required />
              <TextArea label="Letter" name="letterBody" defaultValue={c.letterBody} rows={20} required hint="Start a line with ## to make it a heading." />
            </ActionForm>
          ),
        },
        {
          id: "pdf",
          label: "Letter PDF",
          icon: "file",
          content: (
            <>
              <p className="mb-5">
                <a href={c.letterPdf} className="link" target="_blank" rel="noopener">
                  Open the current PDF
                </a>
              </p>
              <ActionForm action={uploadLetter} submitLabel="Replace PDF" submitIcon="upload">
                <Field label="New PDF (up to 4 MB)" name="file" type="file" accept="application/pdf" required />
              </ActionForm>
            </>
          ),
        },
      ],
    },
    {
      id: "photos",
      label: "Photos",
      icon: "image",
      sections: [
        {
          id: "photos",
          label: "Photos",
          icon: "image",
          content: (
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
          ),
        },
      ],
    },
  ];

  return (
    <>
      <PageTitle icon="pencil" title="Edit website" />
      <SubNav label="Edit website" tabs={tabs} initial={view} initialSection={section} />
    </>
  );
}
