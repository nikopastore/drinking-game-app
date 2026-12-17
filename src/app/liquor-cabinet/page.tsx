import { Metadata } from "next";
import { LiquorCabinetClient } from "./LiquorCabinetClient";

export const metadata: Metadata = {
  title: "My Bar Cart – Cocktails You Can Make",
  alternates: { canonical: "/liquor-cabinet" },
  robots: { index: false, follow: true },
  description:
    "Track what's in your liquor cabinet and discover cocktails you can make with your ingredients.",
};

export default function LiquorCabinetPage() {
  return <LiquorCabinetClient />;
}
