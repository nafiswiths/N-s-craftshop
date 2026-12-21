import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrder } from "@/components/sections/TrackOrder";

export const metadata: Metadata = { title: "Track your order", description: "Check the status of your nspxce_ order with your order code and phone number." };

export default function TrackPage() {
  return (
    <Suspense>
      <TrackOrder />
    </Suspense>
  );
}
