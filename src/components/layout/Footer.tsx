"use client";

import Link from "next/link";
import { useShop } from "@/lib/store";
import { waLink } from "@/lib/format";
import { PawPrint } from "../art/Cats";
import { Wordmark } from "./Header";
import { MochiCat } from "../mochi/MochiCat";
import { FacebookIcon, InstagramIcon, LockIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "../ui/Icons";
import { NAV } from "./Header";

export function Footer() {
  const { settings } = useShop();
  const c = settings.contact;
  const links = [
    c.phone && { href: `tel:${c.phone}`, label: c.phone, icon: <PhoneIcon />, name: "Call" },
    c.whatsapp && { href: waLink(c.whatsapp), label: "WhatsApp", icon: <WhatsAppIcon />, name: "WhatsApp" },
    c.email && { href: `mailto:${c.email}`, label: c.email, icon: <MailIcon />, name: "Email" },
    c.instagram && { href: c.instagram, label: "Instagram", icon: <InstagramIcon />, name: "Instagram" },
    c.facebook && { href: c.facebook, label: "Facebook", icon: <FacebookIcon />, name: "Facebook" },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode; name: string }[];

  return (
    <footer className="scallop-top polka polka-white relative z-10 mt-16 pb-28 pt-12 md:pb-10">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <Wordmark className="text-4xl" />
          </div>
          <p className="mt-3 max-w-xs text-sm text-plum-soft">Handmade crochet, paintings and tiny treasures, made slowly with love (and supervised by cats).</p>
          <p className="mt-2 font-script text-2xl text-rose">made by hand, with heart</p>
          <MochiCat pose="loaf" yarn size={150} className="mt-3" label="Mochi the cat, napping next to her yarn ball" />
        </div>
        <nav aria-label="Footer">
          <h2 className="text-xl">Explore</h2>
          <ul className="mt-2 grid grid-cols-2 gap-1 text-sm">
            {NAV.map((n) => (
              <li key={n.href}><Link className="inline-flex min-h-11 items-center hover:underline" href={n.href}>{n.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-xl">Say hello</h2>
          <ul className="mt-2 grid gap-1 text-sm">
            {links.map((l) => (
              <li key={l.name}>
                <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:underline" aria-label={`${l.name}: ${l.label}`}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white ring-1 ring-pink">{l.icon}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center gap-2 px-5 text-xs text-plum-soft sm:flex-row sm:justify-between">
        <p className="flex items-center gap-2">
          <PawPrint size={16} color="#E98FB3" /> © {new Date().getFullYear()} nspace_ · Cash on delivery across Bangladesh <PawPrint size={16} color="#E98FB3" />
        </p>
        <Link href="/admin/login" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/80 px-3 font-semibold ring-1 ring-pink hover:bg-white hover:text-plum">
          <LockIcon size={14} /> Admin login
        </Link>
      </div>
    </footer>
  );
}
