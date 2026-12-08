import type { Metadata } from "next";
import ServiceDesk from "./service-desk";
import "./service-desk.css";
import "./workspace-design.css";

export const metadata: Metadata = {
  title: "Service Desk – Simulasi",
  robots: { index: false, follow: false },
};

export default function ServiceDeskPage() {
  return <ServiceDesk />;
}
