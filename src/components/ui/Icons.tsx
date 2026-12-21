/* Minimal line icons (original). */
type P = { size?: number; className?: string; filled?: boolean };
const base = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export const HeartIcon = ({ size = 22, className, filled }: P) => (
  <svg {...base(size)} className={className} fill={filled ? "currentColor" : "none"}><path d="M12 20.5s-7.5-4.6-9.6-9.3A5.2 5.2 0 0 1 12 6.3a5.2 5.2 0 0 1 9.6 4.9C19.5 15.9 12 20.5 12 20.5z" /></svg>
);
export const BagIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></svg>
);
export const SearchIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>
);
export const HomeIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 11l8-6.5 8 6.5" /><path d="M6 10v9h12v-9" /><path d="M10 19v-5h4v5" /></svg>
);
export const ShopIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 9l1.5-4h13L20 9" /><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" /><path d="M5.5 12v7h13v-7" /></svg>
);
export const MenuIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 7h16M4 12h16M4 17h10" /></svg>
);
export const PhoneIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6.6 3.5l2.6 3.3-1.6 2.3a11 11 0 0 0 7.3 7.3l2.3-1.6 3.3 2.6-1.4 2.6c-.4.6-1 1-1.8.9C10 20.2 3.8 14 3.1 6.1c-.1-.8.3-1.4.9-1.8z" /></svg>
);
export const WhatsAppIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 20l1.2-4A8 8 0 1 1 8 18.8z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a3.6 3.6 0 0 1-1.8-1.8l.8-1-1-2z" /></svg>
);
export const MailIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4 7l8 6 8-6" /></svg>
);
export const InstagramIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><rect x="4" y="4" width="16" height="16" rx="4.5" /><circle cx="12" cy="12" r="3.6" /><circle cx="17" cy="7" r=".6" fill="currentColor" /></svg>
);
export const FacebookIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M14.5 8.5H16V5.2h-2.2c-2.4 0-3.6 1.5-3.6 3.8v2H8.2v3.2h2V21h3.3v-6.8h2.3l.5-3.2h-2.8V9.4c0-.6.3-.9 1-.9z" /></svg>
);
export const CopyIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
);
export const TrashIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>
);
export const CheckIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const UserIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20.2c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4" /></svg>
);
export const LockIcon = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><rect x="5" y="10.5" width="14" height="9.5" rx="2.2" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>
);
/** Google "G" mark, used only on the "Continue with Google" button as Google's sign-in guidelines ask. */
export const GoogleIcon = ({ size = 20, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);
