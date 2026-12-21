import Link from "next/link";
import { SleepingCat } from "@/components/art/Cats";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <SleepingCat size={220} />
      <h1 className="text-5xl">Page not found</h1>
      <p className="text-plum-soft">The cat curled up here and the page wandered off.</p>
      <Link href="/" className="btn-primary mt-2 inline-flex min-h-12 items-center rounded-full px-6 font-bold">Back to the shop</Link>
    </main>
  );
}
