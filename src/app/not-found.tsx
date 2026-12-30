import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { PhoneText } from "@/components/ui/phone-text";

export default function NotFound() {
  return (
    <main className="wrap flex min-h-dvh flex-col items-start justify-center gap-6 py-16">
      <Logo />
      <h1>
        <PhoneText short="Page not found">We could not find that page</PhoneText>
      </h1>
      <p>The link may be old, or the address may have a typo.</p>
      <Link href="/" className="btn">
        <Icon name="home" />
        Go to the home page
      </Link>
    </main>
  );
}
