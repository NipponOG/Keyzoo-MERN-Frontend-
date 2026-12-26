// components/ContactSection.js
import BusinessIcon from "@/public/contact/BusinessIcon";
import LegalIcon from "@/public/contact/LegalIcon";
import TalentIcon from "@/public/contact/TalentIcon";

// NEXT_PUBLIC_* values are filled in at build time, so this can live outside the component
const CONTACTS = [
  {
    title: "Business Development",
    text: "Questions about our business, partnerships or anything commercial.",
    email: process.env.NEXT_PUBLIC_BUSINESS_EMAIL,
    Icon: BusinessIcon,
  },
  {
    title: "Legal Department",
    text: "Clarification or help with any legal matter.",
    email: process.env.NEXT_PUBLIC_LEGAL_EMAIL,
    Icon: LegalIcon,
  },
  {
    title: "Talent Team",
    text: "Looking for a new opportunity? Our Talent team can help.",
    email: process.env.NEXT_PUBLIC_TALENT_EMAIL,
    Icon: TalentIcon,
  },
];

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

// A gradient looks like the old blurred circle but is much cheaper to paint than a CSS blur filter
const GLOW = { background: "radial-gradient(60% 50% at 50% 0%, rgba(126, 34, 206, 0.35), transparent 70%)" };

export default function ContactSection() {
  return (
    <section style={GLOW} className="flex min-h-screen items-center bg-black px-4 py-16 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mx-auto mb-12 max-w-xl text-center">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Contact Us</h1>
          <p className="mt-3 text-gray-400">Need help or have a suggestion? Send us an email.</p>
        </header>

        <ul className="grid gap-5 md:grid-cols-3">
          {CONTACTS.map(({ title, text, email, Icon }) => (
            <li key={title} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-purple-500/50 hover:bg-white/[0.06]">
              <div aria-hidden="true" className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/15 text-purple-300 [&>*]:h-7 [&>*]:w-7">
                <Icon />
              </div>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="mb-5 mt-2 text-sm leading-6 text-gray-400">{text}</p>
              {email ? (
                <a href={`mailto:${email}`} className="mt-auto break-all text-sm font-medium text-purple-300 hover:underline">
                  {email}
                </a>
              ) : (
                <span className="mt-auto text-sm text-gray-500">Email not available</span>
              )}
            </li>
          ))}
        </ul>

        {SUPPORT_EMAIL && (
          <div className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
            <div>
              <h2 className="text-xl font-semibold">Issues with a purchase?</h2>
              <p className="mt-1 text-sm text-gray-400">The quickest way to resolve it is to create a ticket.</p>
            </div>
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Purchase issue")}&body=${encodeURIComponent("Order ID:\nWhat went wrong:\n")}`}
              className="shrink-0 rounded-lg bg-white px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-purple-100"
            >
              Email support
            </a>
          </div>
        )}
      </div>
    </section>
  );
}