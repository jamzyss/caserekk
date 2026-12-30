import type { Metadata } from "next";
import { NewsView } from "./NewsView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Aktualności",
  path: "/news",
  description:
    "Aktualności caserek: zmiany w symulatorze, nowe skrzynki, losowanie z Web Crypto i aktualizacje interfejsu.",
});

export default function NewsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Aktualności", path: "/news" },
        ])}
      />
      <NewsView />
    </>
  );
}
