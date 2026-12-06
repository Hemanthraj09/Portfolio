import type { Metadata } from "next";
import CertificationsClient from "./CertificationsClient";

export const metadata: Metadata = {
  title: "Certifications | Hemanth Raj",
  description:
    "Certifications, hackathon achievements, and leadership recognitions earned by Hemanth Raj.",
};

export default function CertificationsPage() {
  return <CertificationsClient />;
}
