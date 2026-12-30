import type { Metadata } from "next";
import { PrivacyView } from "./PrivacyView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Polityka prywatności",
  path: "/privacy",
  description:
    "Polityka prywatności caserek: jakie dane zapisujemy w localStorage, czego nie zbieramy i jak usunąć swoje dane.",
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Prywatność", path: "/privacy" },
        ])}
      />
      <PrivacyView />
    </>
  );
}
