import type { Metadata } from "next";
import DemoReset from "@/components/DemoReset";

export const metadata: Metadata = { title: "Clutch · Demo", robots: { index: false } };

export default function DemoPage() {
  return <DemoReset />;
}
