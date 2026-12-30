import type { Metadata } from "next";
import { TradeUpView } from "./TradeUpView";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Symulator Trade Up",
  path: "/trade-up",
  description:
    "Symulator kontraktów Trade Up: wybierz 10 przedmiotów tej samej rzadkości i wymień je na jeden przedmiot z następnego poziomu rzadkości.",
});

export default function TradeUpPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Strona główna", path: "/" },
          { name: "Trade Up", path: "/trade-up" },
        ])}
      />
      <TradeUpView />
    </>
  );
}
