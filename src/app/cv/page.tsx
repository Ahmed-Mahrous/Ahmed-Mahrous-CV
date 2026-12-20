import type { Metadata } from "next";
import { PrintCv } from "@/components/print-cv";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "CV · Ahmed Mahrous",
  description:
    "Printable ATS CV for Ahmed Mahrous, Flutter Developer | Mobile Engineering.",
};

export default function CvPage() {
  return (
    <>
      <SiteHeader />
      <PrintCv />
    </>
  );
}
