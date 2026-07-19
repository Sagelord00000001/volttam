import type { Metadata } from "next";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import FaqClient from "./FaqClient";
import { APEX_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Common questions about Volttam properties and paint products.",
  alternates: { canonical: `${APEX_URL}/faq` },
};

export default function FaqPage() {
  return (
    <>
      <Header />
      <FaqClient />
      <Footer />
    </>
  );
}
