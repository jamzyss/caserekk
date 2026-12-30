import type { Metadata } from "next";
import { FaqView } from "./FaqView";
import { JsonLd } from "@/components/JsonLd";
import { messages } from "@/lib/i18n";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Najczęstsze pytania (FAQ)",
  path: "/faq",
  description:
    "Najczęstsze pytania o caserek: czy symulator jest darmowy, jak działają szanse, skąd pochodzą skrzynki i jak zresetować ekwipunek.",
});

export default function FaqPage() {
  const pl = messages.pl;
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Strona główna", path: "/" },
            { name: "FAQ", path: "/faq" },
          ]),
          faqJsonLd(pl.faq),
        ]}
      />
      <FaqView />
    </>
  );
}
