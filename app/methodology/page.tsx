import type { Metadata } from "next";
import { MethodologyView } from "./MethodologyView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Metodologia losowania",
  path: "/methodology",
  description:
    "Metodologia losowania w caserek: kolejność losowania, progi float, szansa StatTrak, wycena, kontrakty Trade Up i generator Web Crypto.",
});

export default function MethodologyPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Metodologia", path: "/methodology" },
        ])}
      />
      <MethodologyView />
    </>
  );
}
