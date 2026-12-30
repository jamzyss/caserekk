import type { Metadata } from "next";
import { CalculatorView } from "./CalculatorView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Kalkulator skrzynek CS2",
  path: "/calculator",
  description:
    "Policz, ile średnio kosztuje wylosowanie noża, rękawic lub przedmiotu Utajnionego, albo zasymuluj 10 000 otwarć i sprawdź rozkład rzadkości.",
});

export default function CalculatorPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Kalkulator", path: "/calculator" },
        ])}
      />
      <CalculatorView />
    </>
  );
}
