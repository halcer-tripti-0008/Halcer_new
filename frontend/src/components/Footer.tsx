import { getContactInfo } from "@/lib/content";
import { FooterView } from "./FooterView";

/** Site footer. Loads the social links saved in the admin panel, then renders the footer itself. */
export async function Footer({ showCta = false }: { showCta?: boolean }) {
  const { socials } = await getContactInfo();
  return <FooterView showCta={showCta} socials={socials ?? undefined} />;
}
