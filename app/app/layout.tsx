import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Edzoro Student Portal",
    template: "%s · Edzoro Portal",
  },
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return children;
}
