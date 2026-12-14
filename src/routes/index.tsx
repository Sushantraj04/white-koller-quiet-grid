import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowUpRight, Plus, Users, MessageSquare, CalendarCheck, Repeat, Target, Menu, X, Mail, Clock, Play } from "lucide-react";
import { Reveal, useInView } from "@/components/site/Reveal";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { submitContact } from "@/lib/contact.functions";
import { WHATSAPP_URL } from "@/lib/contact";

const HERO = "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1920";
const ABOUT = "https://images.pexels.com/photos/4144923/pexels-photo-4144923.jpeg?auto=compress&cs=tinysrgb&w=1200";
const CTA = "https://images.pexels.com/photos/3182746/pexels-photo-3182746.jpeg?auto=compress&cs=tinysrgb&w=1200";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "White Koller | Turning business potential into measurable growth" },
      { name: "description", content: "Appointment booking for B2B and D2C businesses in India. Pay only for meetings that actually happen." },
      { property: "og:title", content: "White Koller | Appointment setting that fills your calendar" },
      { property: "og:description", content: "We call your prospects and book meetings with the genuinely interested ones. Pay per meeting." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: HERO },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: HERO },
    ],
  }),
  component: Index,
});

const NAV = [["Services", "#services"], ["How it works", "#process"], ["About", "#about"], ["Our clients", "#clients"], ["FAQ", "#faq"]] as const;

const WHY = [
  { icon: Users, t: "Qualified Decision-Makers", d: "We connect your business with the people who actually have the authority to make buying decisions." },
  { icon: MessageSquare, t: "Personalized Outreach", d: "Every conversation is tailored to your prospect’s business, needs, and challenges — never a generic pitch." },
  { icon: CalendarCheck, t: "Consistent Appointments", d: "We keep your sales calendar moving with a steady flow of qualified meetings." },
  { icon: Repeat, t: "Smart Follow-Ups", d: "We turn unanswered messages into meaningful conversations through strategic and timely follow-ups." },
  { icon: Target, t: "Quality Over Quantity", d: "We focus on booking relevant prospects, not filling your calendar with meetings that go nowhere." },
];

type Group = { name: string; items: [string, string][] };
const SERVICES: Record<"B2B" | "D2C", { blurb: string; groups: Group[] }> = {
  B2B: {
    blurb: "For agencies and tech companies that want meetings with business clients.",
    groups: [
      { name: "Marketing Agencies", items: [
        ["Digital Marketing Agency", "Meetings with businesses ready to grow online."],
        ["SEO Agency", "Meetings with brands that want to rank higher."],
        ["PPC Agency", "Meetings with advertisers who want better ad returns."],
        ["Social Media Marketing Agency", "Meetings with brands that want a stronger social presence."],
        ["Web Design Agency", "Meetings with businesses that need a better website."],
        ["Web Development Agency", "Meetings with companies building or rebuilding websites."],
        ["Graphic Design Agency", "Meetings with brands that need standout visuals."],
        ["Performance Marketing Agency", "Meetings with businesses that want measurable ad results."],
        ["Influencer Marketing Agency", "Meetings with brands looking to work with creators."],
      ] },
      { name: "Technology Agencies", items: [
        ["Software Development Agency", "Meetings with companies that need custom software."],
        ["SaaS Company", "Meetings with buyers ready to try your product."],
        ["AI Automation Agency", "Meetings with businesses that want to automate their work."],
        ["AI Chatbot Agency", "Meetings with companies that want smarter customer chat."],
        ["Mobile App Development Agency", "Meetings with founders and brands planning an app."],
      ] },
    ],
  },
  D2C: {
    blurb: "For coaching, education and consulting businesses that want meetings with individual customers.",
    groups: [
      { name: "Coaching & Consulting", items: [["Sales Coaching", "Meetings with people who want to sell better."]] },
      { name: "Education & Training", items: [
        ["Language Training", "Meetings with learners ready to start a language course."],
        ["Coding Bootcamps", "Meetings with aspiring developers ready to enroll."],
      ] },
      { name: "Personal & Professional Services", items: [["Study Abroad Consultants", "Meetings with students planning to study abroad."]] },
    ],
  },
};

const STEPS = [
  ["Business understanding", "You share your business information, products or services, ideal customer profile and target audience."],
  ["Prospect research & list preparation", "We either work with your contact list or research and prepare a targeted prospect database ourselves."],
  ["Script development", "We create a customized calling script based on your offering and get your approval before starting."],
  ["Cold calling & outreach", "Our agents contact prospects, understand their requirements and introduce your offering when relevant."],
  ["Lead qualification & reporting", "We share daily reports, call notes and recordings of interested prospects."],
  ["Lead delivery", "We deliver interested and qualified prospects according to the agreed campaign requirements."],
] as const;

const FAQ = [
  ["How does pricing work?", "You pay for each successful meeting, meaning the prospect actually attends. Rates are agreed before the campaign starts."],
  ["What if I don't have a contact list?", "We research target companies, identify decision-makers and build the contact database for you."],
  ["What counts as an interested lead?", "The prospect shows genuine interest and matches your agreed target audience. A call being answered does not count as a lead."],
  ["What happens to duplicate or invalid leads?", "They are handled according to the replacement policy agreed with you before the campaign starts."],
] as const;

function Eyebrow({ children, dark = false }: { children: string; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] ${dark ? "border-ink-foreground/20 bg-ink-foreground/10 text-ink-foreground/80" : "border-border bg-card text-muted-foreground"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-highlight" />{children}
    </span>
  );
}

function CtaButton({ href, children, variant = "dark" }: { href: string; children: string; variant?: "dark" | "ghost" | "light" }) {
  const styles = { dark: "bg-ink text-ink-foreground border-ink", ghost: "bg-ink-foreground/10 text-ink-foreground border-ink-foreground/25 backdrop-blur-md", light: "bg-ink-foreground text-ink border-ink-foreground" }[variant];
  return (
    <a href={href} className={`group relative inline-flex items-center gap-2 overflow-hidden rounded-md border px-6 py-3 text-sm font-medium transition-transform duration-300 hover:-translate-y-0.5 ${styles}`}>
      <span className="relative h-5 overflow-hidden">
        <span className="block transition-transform duration-500 group-hover:-translate-y-full">{children}</span>
        <span className="absolute inset-0 translate-y-full transition-transform duration-500 group-hover:translate-y-0">{children}</span>
      </span>
      <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
    </a>
  );
}

function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 40);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-ink-foreground/10 bg-ink/80 py-3 backdrop-blur-xl" : "py-5"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 text-ink-foreground">
        <a href="#home" className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-ink-foreground font-serif text-lg text-ink">W</span>
          <span className="text-lg tracking-tight">White Koller</span>
        </a>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV.map(([l, h]) => (
            <a key={h} href={h} className="group relative text-sm text-ink-foreground/80 transition-colors hover:text-ink-foreground">
              {l}<span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-highlight transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="hidden lg:block"><CtaButton href="#contact" variant="light">Contact us</CtaButton></div>
        <button aria-label={open ? "Close menu" : "Open menu"} className="lg:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="mx-6 mt-3 rounded-xl border border-ink-foreground/10 bg-ink/95 p-6 backdrop-blur-xl lg:hidden">
          {[...NAV, ["Contact us", "#contact"] as const].map(([l, h]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="block py-2.5 text-ink-foreground">{l}</a>
          ))}
        </div>
      )}
    </header>
  );
}

function Hero() {
  const words = ["Turning", "Business", "Potential", "Into"];
  return (
    <section id="home" className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink text-ink-foreground">
      <img src={HERO} alt="Sales team reviewing their pipeline together" fetchPriority="high" className="kenburns absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/75 to-ink/40" />
      <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl justify-between px-6">
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className="gridline h-full w-px bg-ink-foreground/10" style={{ animationDelay: `${i * 90}ms` }} />
        ))}
      </div>
      <div className="relative mx-auto w-full max-w-7xl px-6 pb-20 pt-40">
        <div className="rise" style={{ "--d": "200ms" } as CSSProperties}><Eyebrow dark>Pay per meeting · B2B &amp; D2C · India</Eyebrow></div>
        <h1 className="mt-6 max-w-4xl font-serif text-5xl leading-[1.02] tracking-tight sm:text-7xl lg:text-[5.5rem]">
          {words.map((w, i) => (
            <span key={w} className="rise mr-[0.25em] inline-block" style={{ "--d": `${350 + i * 90}ms` } as CSSProperties}>{w}</span>
          ))}
          <span className="rise inline-block italic text-highlight" style={{ "--d": "750ms" } as CSSProperties}>Measurable Growth.</span>
        </h1>
        <p className="rise mt-6 max-w-xl text-base leading-relaxed text-ink-foreground/75 sm:text-lg" style={{ "--d": "950ms" } as CSSProperties}>
          Appointment booking for B2B and D2C businesses in India. We call your prospects and book meetings with the ones who are genuinely interested, and you pay for each meeting that actually happens.
        </p>
        <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--d": "1100ms" } as CSSProperties}>
          <CtaButton href="#contact" variant="light">Start now</CtaButton>
          <CtaButton href="#clients" variant="ghost">See who we've worked with</CtaButton>
        </div>
        <div className="rise mt-14 flex flex-wrap gap-x-10 gap-y-3 border-t border-ink-foreground/15 pt-6 font-mono text-xs uppercase tracking-widest text-ink-foreground/60" style={{ "--d": "1250ms" } as CSSProperties}>
          <span>Pay on results</span><span>Approved scripts</span><span>Daily reports</span>
        </div>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, italic, sub, center = false }: { eyebrow: string; title: string; italic: string; sub: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <Reveal><Eyebrow>{eyebrow}</Eyebrow></Reveal>
      <Reveal delay={100}><h2 className="mt-5 font-serif text-4xl leading-[1.05] tracking-tight sm:text-6xl">{title} <em className="text-muted-foreground">{italic}</em></h2></Reveal>
      <Reveal delay={200}><p className="mt-5 text-lg text-muted-foreground">{sub}</p></Reveal>
    </div>
  );
}

function Why() {
  return (
    <section className="py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHead eyebrow="Why choose us" title="The right partner for a" italic="fuller calendar." sub="Here’s what makes White Koller the right partner for filling your calendar with qualified sales opportunities." />
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map(({ icon: Icon, t, d }, i) => (
            <Reveal key={t} delay={i * 80} className="group bg-card p-8 transition-colors duration-500 hover:bg-ink hover:text-ink-foreground">
              <Icon className="h-6 w-6 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110 group-hover:text-highlight" />
              <h3 className="mt-10 text-xl font-medium">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground transition-colors group-hover:text-ink-foreground/70">{d}</p>
            </Reveal>
          ))}
          <Reveal delay={400} className="flex flex-col justify-between bg-accent p-8">
            <span className="font-mono text-xs uppercase tracking-widest">Proof, not promises</span>
            <a href="#clients" className="group mt-10 flex items-center justify-between font-serif text-3xl">See who we've worked with <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:rotate-45" /></a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Services() {
  const [tab, setTab] = useState<"B2B" | "D2C">("B2B");
  const data = SERVICES[tab];
  return (
    <section id="services" className="scroll-mt-20 bg-ink py-28 text-ink-foreground">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <Reveal><Eyebrow dark>Our service</Eyebrow></Reveal>
            <Reveal delay={100}><h2 className="mt-5 font-serif text-4xl leading-[1.05] sm:text-6xl">Appointment setting, <em className="text-highlight">done right.</em></h2></Reveal>
            <Reveal delay={200}><p className="mt-5 text-lg text-ink-foreground/65">We book meetings between you and genuinely interested prospects. Choose the side that matches your business.</p></Reveal>
          </div>
          <Reveal delay={250}>
            <div role="tablist" className="relative inline-flex rounded-full border border-ink-foreground/15 p-1">
              <span className="absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-ink-foreground transition-transform duration-500" style={{ transform: tab === "B2B" ? "translateX(0)" : "translateX(100%)" }} />
              {(["B2B", "D2C"] as const).map((k) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`relative z-10 w-40 rounded-full py-2.5 text-sm font-medium transition-colors duration-500 ${tab === k ? "text-ink" : "text-ink-foreground/70"}`}>{k} Appointment Setting</button>
              ))}
            </div>
          </Reveal>
        </div>
        <p key={`b-${tab}`} className="rise mt-12 font-mono text-xs uppercase tracking-widest text-ink-foreground/50">{data.blurb}</p>
        <div key={tab} className="mt-8 space-y-12">
          {data.groups.map((g) => (
            <div key={g.name}>
              <h3 className="mb-5 border-b border-ink-foreground/15 pb-3 font-serif text-2xl italic">{g.name}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map(([t, d], i) => (
                  <div key={t} className="rise group relative overflow-hidden rounded-xl border border-ink-foreground/10 bg-ink-foreground/[0.03] p-6 transition-all duration-500 hover:-translate-y-1 hover:border-highlight/50" style={{ "--d": `${i * 50}ms` } as CSSProperties}>
                    <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-highlight transition-transform duration-500 group-hover:scale-x-100" />
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-medium">{t}</h4>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-foreground/40 transition-all duration-500 group-hover:rotate-45 group-hover:text-highlight" />
                    </div>
                    <p className="mt-3 text-sm text-ink-foreground/60">{d}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <Reveal className="mt-20 text-center"><p className="font-serif text-3xl sm:text-4xl">You focus on your business. <em className="text-highlight">We'll focus on filling your calendar.</em></p></Reveal>
      </div>
    </section>
  );
}

function Process() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <section id="process" className="scroll-mt-20 py-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHead eyebrow="How it works" title="Six clear steps." italic="Zero guesswork." sub="We get your approval on the script before any calls begin." />
        <div ref={ref} className="relative mt-16">
          <div className="absolute left-0 right-0 top-6 hidden h-px bg-border lg:block">
            <div className="h-full origin-left bg-ink transition-transform duration-[2000ms] ease-out" style={{ transform: inView ? "scaleX(1)" : "scaleX(0)" }} />
          </div>
          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 150} className="relative">
                <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full border border-border bg-background font-mono text-sm transition-colors duration-500 hover:bg-ink hover:text-ink-foreground">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 font-medium">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="scroll-mt-20 pb-28">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2">
        <Reveal className="relative overflow-hidden rounded-2xl">
          <img src={ABOUT} alt="White Koller agent on a prospect call" loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-[1500ms] hover:scale-105" />
          <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-ink-foreground/20 bg-ink/70 p-5 text-ink-foreground backdrop-blur-md">
            <p className="font-mono text-xs uppercase tracking-widest text-highlight">Our approach</p>
            <p className="mt-2 font-serif text-2xl">Questions first. Pitch later.</p>
          </div>
        </Reveal>
        <div>
          <SectionHead eyebrow="About" title="Built for businesses that want" italic="real conversations." sub="White Koller provides performance-based lead generation for B2B and D2C businesses in India. Our agents start with questions, not a pitch, so the leads you receive come from real conversations." />
          <div className="mt-12 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border">
            {[["Per meeting", "pay on results"], ["B2B & D2C", "businesses we serve"], ["Questions", "before any pitch"]].map(([a, b], i) => (
              <Reveal key={a} delay={300 + i * 120} className="bg-card p-5">
                <p className="font-serif text-2xl sm:text-3xl">{a}</p>
                <p className="mt-1 text-xs text-muted-foreground">{b}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-20 border-t border-border py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[1fr_1.4fr]">
        <SectionHead eyebrow="FAQ" title="Common" italic="questions." sub="Everything you need to know before your first campaign." />
        <div>
          {FAQ.map(([q, a], i) => (
            <Reveal key={q} delay={i * 80} className="border-b border-border">
              <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium">
                {q}<Plus className={`h-5 w-5 shrink-0 transition-transform duration-500 ${open === i ? "rotate-45" : ""}`} />
              </button>
              <div className={`grid transition-all duration-500 ${open === i ? "grid-rows-[1fr] pb-6 opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <p className="overflow-hidden text-muted-foreground">{a}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  const saveContact = useServerFn(submitContact);
  const submission = useMutation({
    mutationFn: saveContact,
    onSuccess: (result) => { if (result.ok) setSent(true); },
  });
  const field = "w-full rounded-md border border-ink-foreground/15 bg-ink-foreground/5 px-4 py-3 text-sm text-ink-foreground placeholder:text-ink-foreground/40 outline-hidden transition-colors focus:border-highlight";
  return (
    <section id="contact" className="scroll-mt-20 px-4 pb-28 sm:px-6">
      <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-ink text-ink-foreground lg:grid-cols-2">
        <div className="relative min-h-80">
          <img src={CTA} alt="Team celebrating a booked meeting" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-linear-to-t from-ink to-transparent" />
          <div className="relative flex h-full flex-col justify-end p-8 sm:p-12">
            <Reveal><Eyebrow dark>Contact us</Eyebrow></Reveal>
            <Reveal delay={100}><h2 className="mt-5 font-serif text-5xl leading-none sm:text-7xl">Ready to <em className="text-highlight">grow?</em></h2></Reveal>
            <Reveal delay={200}><p className="mt-5 max-w-md text-ink-foreground/70">Tell us about your business and we will reply within one working day with next steps.</p></Reveal>
            <Reveal delay={300} className="mt-8 space-y-2 text-sm text-ink-foreground/80">
              <a href="mailto:tarakhant@whitekoller.online" className="flex items-center gap-2"><Mail className="h-4 w-4 text-highlight" /> tarakhant@whitekoller.online</a>
              <a href="mailto:shane@whitekoller.online" className="flex items-center gap-2"><Mail className="h-4 w-4 text-highlight" /> shane@whitekoller.online</a>
              <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-highlight" /> Mon–Fri, 9am–6pm</p>
            </Reveal>
          </div>
        </div>
        <form className="space-y-4 p-8 sm:p-12" onSubmit={(e) => {
          e.preventDefault();
          if (submission.isPending) return;
          const values = new FormData(e.currentTarget);
          submission.mutate({ data: {
            name: String(values.get("name") ?? ""),
            email: String(values.get("email") ?? ""),
            service: String(values.get("service") ?? ""),
            message: String(values.get("message") ?? ""),
            trap: String(values.get("website") ?? ""),
          } });
        }}>
          {sent ? (
            <div className="rise flex h-full flex-col justify-center"><p className="font-serif text-4xl">Thank you.</p><p className="mt-3 text-ink-foreground/70">We'll be in touch within one working day.</p></div>
          ) : (<>
            <label className="hidden" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <label className="block text-sm">Name<input name="name" maxLength={120} required className={`${field} mt-2`} placeholder="Your name" /></label>
            <label className="block text-sm">Email<input name="email" maxLength={254} required type="email" className={`${field} mt-2`} placeholder="you@company.com" /></label>
            <label className="block text-sm">What do you need help with?
              <select name="service" className={`${field} mt-2`} defaultValue="">
                <option value="" disabled>Select an option</option>
                {["B2B leads (I have a contact list)", "B2B leads (build my contact list)", "D2C lead generation", "Appointment setting", "Follow-up & sales support", "Not sure yet"].map((o) => <option key={o} className="text-foreground">{o}</option>)}
              </select>
            </label>
            <label className="block text-sm">Message<textarea name="message" maxLength={5000} rows={4} className={`${field} mt-2`} placeholder="Tell us about your business" /></label>
            {(submission.isError || submission.data?.ok === false) && <p role="alert" className="text-sm text-ink-foreground">Your message could not be saved. Please try again or chat with us on WhatsApp.</p>}
            <button disabled={submission.isPending} type="submit" className="group flex w-full items-center justify-center gap-2 rounded-md bg-highlight py-3.5 text-sm font-medium text-ink transition-transform hover:-translate-y-0.5 disabled:opacity-60">{submission.isPending ? "Sending…" : "Send message"} <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" /></button>
          </>)}
        </form>
      </div>
    </section>
  );
}

function Clients() {
  const logos = ["Company 1", "Company 2", "Company 3", "Company 4", "Company 5", "Company 6"];
  return (
    <section id="clients" className="scroll-mt-20 pb-28">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHead center eyebrow="Our clients" title="Companies we've" italic="worked with." sub="Businesses that trust White Koller with their growth." />
      </div>
      <div className="relative mt-14 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
        <div className="marquee flex w-max gap-4">
          {[...logos, ...logos].map((l, i) => (
            <div key={i} className="grid h-24 w-56 place-items-center rounded-xl border border-border bg-card font-serif text-2xl text-muted-foreground">{l}</div>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-24 max-w-7xl px-6">
        <Reveal><h3 className="font-serif text-4xl sm:text-5xl">Hear it from <em className="text-muted-foreground">our clients.</em></h3></Reveal>
        <Reveal delay={100}><p className="mt-3 text-muted-foreground">Short video testimonials from the people we work with.</p></Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Reveal key={i} delay={i * 120} className="group">
              <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl bg-ink">
                <div className="absolute inset-0 bg-linear-to-br from-ink-foreground/10 to-transparent transition-transform duration-700 group-hover:scale-110" />
                <span className="relative grid h-16 w-16 place-items-center rounded-full bg-ink-foreground text-ink transition-transform duration-500 group-hover:scale-110"><Play className="ml-1 h-6 w-6" /></span>
              </div>
              <p className="mt-4 font-medium">Client name</p>
              <p className="text-sm text-muted-foreground">Company, role</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-ink pt-20 text-ink-foreground">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-10 border-b border-ink-foreground/10 pb-14 md:flex-row">
          <div><p className="font-serif text-3xl">White Koller</p><p className="mt-2 text-ink-foreground/60">Turning business potential into measurable growth.</p></div>
          <div className="flex gap-8 text-sm text-ink-foreground/70">
            {[["Services", "#services"], ["Our approach", "#process"], ["About", "#about"], ["Contact", "#contact"]].map(([l, h]) => <a key={h} href={h} className="hover:text-highlight">{l}</a>)}
          </div>
        </div>
        <p className="select-none py-6 text-center font-serif text-[18vw] leading-none text-ink-foreground/[0.06]">White Koller</p>
        <p className="pb-8 text-xs text-ink-foreground/50">Photos from <a href="https://www.pexels.com" className="underline">Pexels</a>. © 2025 White Koller. All rights reserved.</p>
      </div>
    </footer>
  );
}

function Index() {
  return (
    <main className="bg-background">
      <Header />
      <Hero />
      <Why />
      <Services />
      <Process />
      <About />
      <Faq />
      <Contact />
      <Clients />
      <Footer />
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp — quick call" className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full border border-ink/10 bg-highlight px-5 py-4 text-ink shadow-xl transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
        <MessageSquare aria-hidden="true" className="h-6 w-6 shrink-0" />
        <span className="text-left"><span className="block text-sm font-semibold">Let's talk</span><span className="block text-xs">WhatsApp · Quick call</span></span>
      </a>
    </main>
  );
}
