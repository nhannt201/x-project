import { Metadata } from "next";
import MaintenanceUI from "@/ui/MaintenanceUI";

export const metadata: Metadata = {
  title: "Oops! Bảo trì",
  robots: {
    index: false,
    follow: false,
  },
};

export default function BaoTriPage() {
  return <MaintenanceUI />;
}
