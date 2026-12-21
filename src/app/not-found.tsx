import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="font-script text-5xl text-rose">oops</p>
      <h1 className="text-5xl">Page not found</h1>
      <p className="text-plum-soft">This page wandered off. Let’s get you back to the shop.</p>
      <Link href="/" className="btn-primary mt-2 inline-flex min-h-12 items-center rounded-full px-6 font-bold">Back to the shop</Link>
    </main>
  );
}
