// components/Footer.js
// Server component: no hooks needed. ThemeToggle must have its own 'use client'.

import Image from 'next/image';
import Link from 'next/link';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  MetaIcon,
  InstagramIcon,
  NewTwitterIcon,
  YoutubeIcon,
  DiscordIcon,
} from '@hugeicons/core-free-icons';
import ThemeToggle from './ThemeToggle';

/* ---------- content (edit here) ---------- */
// Items with no href are not rendered, so nothing looks clickable but does nothing.

const LINK_SECTIONS = [
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about-us' },
      { label: 'Contact Us', href: '/contact-us' },
    ],
  },
  {
    title: 'Buy',
    links: [
      { label: 'Collections', href: '/explore' },
      { label: 'Product List', href: '/product-list' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Activation Guides', href: '/activation-guide' },
      { label: 'Support', href: '/support' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Blog', href: '/blog' },
      { label: 'System Status', href: null }, // TODO: add URL
    ],
  },
  {
    title: 'Business',
    links: [
      { label: 'Sell with Keyzoo', href: null }, // TODO: add URL
      { label: 'Wholesale', href: null }, // TODO: add URL
    ],
  },
];

const SOCIALS = [
  { label: 'Facebook', icon: MetaIcon, href: 'https://www.facebook.com/keyzoo' }, // TODO: add URLs
  { label: 'Instagram', icon: InstagramIcon, href: 'https://www.instagram.com/keyzoo' },
  { label: 'Twitter', icon: NewTwitterIcon, href: 'https://twitter.com/keyzoo' },
  { label: 'YouTube', icon: YoutubeIcon, href: 'https://www.youtube.com/keyzoo' },
  { label: 'Discord', icon: DiscordIcon, href: 'https://discord.gg/keyzoo' },
];

const PAYMENTS = [
  { name: 'UPI', src: '/payments_footer/upi.svg' },
  { name: 'Apple Pay', src: '/payments_footer/applepay.svg' },
  { name: 'Visa', src: '/payments_footer/visa.svg' },
  { name: 'MasterCard', src: '/payments_footer/mastercard.svg' },
  { name: 'Amex', src: '/payments_footer/amex.svg' },
];

const LEGAL_LINKS = [
  { label: 'Terms & Conditions', href: '/policy/terms-and-conditions' },
  { label: 'Privacy Policy', href: '/policy/privacy-policy' },
  { label: 'Refund Policy', href: '/policy/refund-policy' },
];

// Only fill these with Keyzoo's OWN real figures and registered entities.
const TRUSTPILOT = { score: 4.1, reviews: 1234, url: 'https://www.trustpilot.com/review/...' } ; // e.g. { score: 4.1, reviews: 1234, url: 'https://www.trustpilot.com/review/...' }
const LEGAL_ENTITIES = []; // e.g. [{ name: '... (Platform operator)', address: '...' }]

const SHOW_ADDRESSES = process.env.NEXT_PUBLIC_SHOW_ADDRESSES === 'false';

/* ---------- styles ---------- */

const linkClass =
  'text-gray-400 transition-colors hover:text-white focus-visible:text-white focus-visible:underline focus-visible:outline-none';

/* ---------- component ---------- */

export default function Footer() {
  const socials = SOCIALS.filter((s) => s.href);

  return (
    <footer className="w-full bg-[#1e1e1e] text-sm text-white">
      {/* Payment methods */}
      <div className="border-b border-neutral-800">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-4 py-4 sm:justify-start">
          <span className="text-gray-300">Pay via</span>
          {PAYMENTS.map((p) => (
            <Image
              key={p.name}
              src={p.src}
              alt={p.name}
              width={40}
              height={20}
              draggable={false}
            />
          ))}
          <span className="text-gray-400">and more</span>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 text-center sm:grid-cols-3 md:text-left lg:grid-cols-6">
        {/* Trust block (only shown when real figures are provided) */}
        <div className="col-span-2 flex select-none flex-col items-center gap-3 sm:col-span-3 md:items-start lg:col-span-1">
          {TRUSTPILOT && (
            <a
              href={TRUSTPILOT.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-2 md:items-start"
            >
              <Image src="/icons/trust.svg" alt="Trustpilot" width={120} height={40} draggable={false} />
              <Image src="/icons/star.svg" alt="" width={100} height={20} draggable={false} />
              <p className="text-gray-300">
                TrustScore <span className="font-bold text-white">{TRUSTPILOT.score}</span> |{' '}
                <span className="font-bold text-white">{TRUSTPILOT.reviews.toLocaleString('en-US')}</span> reviews
              </p>
            </a>
          )}
        </div>

        {/* Link columns */}
        {LINK_SECTIONS.map((section) => {
          const links = section.links.filter((l) => l.href);
          if (links.length === 0) return null;
          return (
            <nav key={section.title} aria-label={section.title}>
              <h2 className="mb-3 text-base font-semibold text-white">{section.title}</h2>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          );
        })}

        {/* Social */}
        {socials.length > 0 && (
          <nav aria-label="Social media" className="col-span-2 sm:col-span-3 lg:col-span-1">
            <h2 className="mb-3 text-base font-semibold text-white">Follow Us</h2>
            <ul className="flex flex-wrap justify-center gap-4 md:justify-start lg:flex-col">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={`inline-flex items-center gap-3 ${linkClass}`}
                  >
                    <HugeiconsIcon icon={s.icon} size={24} />
                    <span className="hidden lg:inline">{s.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      {/* Legal entities */}
      {SHOW_ADDRESSES && LEGAL_ENTITIES.length > 0 && (
        <div className="border-t border-neutral-800">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pb-12 pt-8 text-gray-400 md:grid-cols-2 lg:grid-cols-4">
            {LEGAL_ENTITIES.map((e) => (
              <address key={e.name} className="not-italic">
                <p className="mb-1 font-semibold text-white">{e.name}</p>
                <p>{e.address}</p>
              </address>
            ))}
          </div>
        </div>
      )}

      {/* Bottom bar */}
      <div className="border-t border-neutral-800 px-4 py-6 text-gray-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
          <p>&copy; {new Date().getFullYear()} Keyzoo. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-white">
                {l.label}
              </Link>
            ))}
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}