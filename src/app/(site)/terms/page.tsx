import type { Metadata } from "next";
import { TileLabel } from "@/components/ui/icon-tile";
import { Prose } from "@/components/site/prose";
import { getContent } from "@/server/services/content";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };

export default async function TermsPage() {
  const { phone, processingFee } = await getContent();
  return (
    <section className="wrap band">
      <h1 className="mb-8">
        <TileLabel icon="file">
          Terms
        </TileLabel>
      </h1>
      <Prose
        text={`## General information
The articles, figures and checklists on this website are general information, not tax, legal or financial advice for your situation. Please speak with us before acting on them.

## Appointments
You can move or cancel an upcoming appointment with the private link you receive when you book, or by calling ${phone}.

## Fees
Consultations are paid after your appointment. A $${processingFee} processing fee is due before a return is filed electronically. It does not apply to back taxes. If a return is rejected because of missing forms or information we asked you for, the fee is due again to resend it.

## Your information
You are responsible for giving us complete and accurate information, and for reviewing your return before it is filed.`}
      />
    </section>
  );
}
