import type { PhotoId } from "@/lib/site";

export type DayHours = { open: number | null; close: number | null };

export type SiteContent = {
  phone: string;
  contactEmail: string;
  address: string;
  consultationPrice: number;
  businessPrice: number;
  processingFee: number;
  /** Sunday first. Hours are 24-hour numbers; null means closed. */
  hours: DayHours[];
  heroTitle: string;
  heroText: string;
  aboutStory: string;
  gratitude: string;
  formsList: string;
  letterTitle: string;
  letterBody: string;
  letterPdf: string;
  shareFileUrl: string;
  zelle: string;
  venmo: string;
  cashapp: string;
  paypal: string;
  photos: Partial<Record<PhotoId, string>>;
};

// Used until staff change something in the dashboard, and if the database is unreachable.
export const DEFAULT_CONTENT: SiteContent = {
  phone: "(404) 259-8712",
  contactEmail: "",
  address: "1995 North Park Place SE, Atlanta, Georgia 30339",
  consultationPrice: 150,
  businessPrice: 150,
  processingFee: 30,
  hours: [
    { open: null, close: null },
    { open: null, close: null },
    { open: 8, close: 19 },
    { open: 8, close: 19 },
    { open: 8, close: 19 },
    { open: 9, close: 17 },
    { open: 8, close: 16 },
  ],
  heroTitle: "File your taxes. Form your LLC.",
  heroText:
    "Tax preparation, financial consultations and business formation in Atlanta, with someone who picks up the phone and explains things plainly.",
  aboutStory: `Lamon & Son began with a father who built his practice one client at a time, as an accountant and a businessman. The painting on this page shows what that looked like: a man at his desk, taking the time to teach his son.

Cedrick Edwards Jr. is that son. After his father's passing, he stepped in to answer the calls, keep the promises and look after the families and business owners who had trusted the practice for years.

Today he serves those clients and welcomes new ones, with the same belief: when we share what we know, we all do better.`,
  gratitude: `The journey has been an emotional one since my father's unforeseen passing, but I am humbled to be able to answer your calls and messages and to help whenever you need it.

I hope to strengthen our business relationship so that we might see each other as friends as well. Through God, all things are possible indeed.`,
  formsList: `W-2 forms | From every job last year, whatever the amount | I had a job
Driver's license photo | Updated, and not expired
Current address | Tell us if you moved during the year
Dependent details | Name, birth date and SSN, as on the SSN card | I have children or dependents
Identity Protection PIN | If the IRS issued one to you or a dependent
Last year's AGI | Adjusted gross income, for new clients only | I am a new client
1095-A | Marketplace health insurance. Bring every copy | I have Marketplace health insurance
SSA-1099 | Social Security benefits | I get Social Security or retirement income
1098 mortgage statement | Some also include your property tax | I own a home
1099-B or 1099-DA | Stock and cryptocurrency sales | I have savings or investments
1099-NEC, 1099-K or 1099-MISC | Self-employment, delivery, rideshare and small business income | I work for myself
1098-E | Student loan interest you paid | I paid for college or student loans
1098-T | Tuition statement | I paid for college or student loans
Dependent care statement | Must show the provider's EIN | I have children or dependents
1099-INT | Interest you earned from a bank | I have savings or investments
Auto loan interest statement | If you financed a new vehicle | I bought a vehicle with a loan
1099-R | 401(k) withdrawals, annuities and life insurance payouts | I get Social Security or retirement income
Bank routing and account numbers | For your refund`,
  letterTitle: "Informational letter for the 2026 tax season",
  letterBody: `Dear valued client,

I pray this message finds you well and that you have had a prosperous and productive year. This is a brief overview of the upcoming tax season, with some advice for moving forward.

## The processing fee
A $30 processing fee is required before your taxes are filed electronically. You do not need to pay it for back taxes. Those are printed and organized for Georgia residents, and emailed to out-of-state residents.

If your return is rejected because of missing forms, or because we did not receive information we asked you for, the $30 fee is due again to send your return a second time.

## Before you book
Before scheduling an appointment, please call the Treasury Offset Program at 1 (800) 304-3107, or log in to your IRS account through ID.me, to check for outstanding balances that may affect your refund. If your refund is taken to cover one of these debts, you are still responsible for paying for our service.

If you expect to owe tax, final balances are due by April 15.

I cannot stress enough the importance of creating an IRS account. Your transcripts, wage and income records, notices, payments and payment arrangements are all there. The more we know about your situation, the better we can help.

## If you work for yourself
If you drive for Uber or Lyft, drive trucks, style hair, code medical records, work construction or security, bake or cater, take photographs, design websites or freelance in any way, talk with us about starting an LLC with its own EIN. We can help you choose a structure, form the business and plan around your situation.

It is time we started treating our names and legacies like the businesses they are.

## What changed for tax year 2026
Standard deduction: $16,100 for single filers, $32,200 for married couples filing jointly and $24,150 for heads of household.

Tips, overtime and car loans: through 2028, eligible taxpayers can deduct up to $25,000 in qualified tips, up to $12,500 in qualified overtime ($25,000 for joint filers) and up to $10,000 a year in interest on loans for new vehicles assembled in the U.S. Income limits apply.

Child Tax Credit: $2,200 for each qualifying child under 17, with up to $1,700 refundable.

Seniors: taxpayers 65 and older may claim an additional $6,000 deduction per eligible person. It phases out above $75,000 of income, or $150,000 for joint filers.

1099 reporting: the threshold for Forms 1099-NEC and 1099-MISC rises from $600 to $2,000. Form 1099-K returns to $20,000 and 200 transactions. You must still report income below these amounts.

Earned Income Tax Credit: up to $8,231 for taxpayers with three or more qualifying children.

Warm regards,
Cedrick Edwards Jr., Tax Specialist Advisor`,
  letterPdf: "/files/informational-letter.pdf",
  shareFileUrl: "",
  zelle: "Cedrick Edwards, (706) 330-4088",
  venmo: "@Edwardsandson19",
  cashapp: "$Edwardsandson19",
  paypal: "",
  photos: {},
};
