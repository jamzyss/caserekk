import type { Metadata } from "next";
import { ContactView } from "./ContactView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Kontakt",
  path: "/contact",
  description:
    "Kontakt z caserek: zgłoś błąd, zaproponuj zmianę lub zapytaj o działanie symulatora. Napisz na kontakt@casersim.eu.",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Kontakt", path: "/contact" },
        ])}
      />
      <ContactView />
    </>
  );
}
