import type { Metadata } from "next";
import FaqClient from "./FaqClient";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Common questions about Volttam properties and paint products.",
};

export default function FaqPage() {
  return <FaqClient />;
}
