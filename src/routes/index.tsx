import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  MapPin,
  Check,
  Leaf,
  Building2,
  House,
  Bug,
  Menu,
  X,
  MessageCircle,
  ChevronDown,
  MoveRight,
  LockKeyhole,
  BadgeCheck,
  Clock3,
} from "lucide-react";
import cleaning from "@/assets/cleaning.asset.json";
import pest from "@/assets/fumigation.asset.json";
import { bookingSchema, services, fumigationEstimate } from "@/lib/booking";
import { submitBooking } from "@/lib/booking.functions";
import { articles } from "@/lib/articles";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vin Vinto | Clean space. Clear mind." },
      {
        name: "description",
        content:
          "Considered cleaning and fumigation for homes and workplaces in Dar es Salaam. Request your Vin Vinto booking online.",
      },
      { property: "og:title", content: "Vin Vinto | Clean space. Clear mind." },
      {
        property: "og:description",
        content: "A fresher home, a brighter workplace and more room for what matters in Dar es Salaam.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const serviceCards = [
  {
    icon: House,
    name: "Home cleaning",
    text: "From everyday refreshes to a spotless new beginning. Thoughtful care for every corner of your home.",
    tag: "Come home to calm",
  },
  {
    icon: Building2,
    name: "Office cleaning",
    text: "Welcoming spaces, focused teams. Professional cleaning that works around your business and your people.",
    tag: "Make work feel better",
  },
  {
    icon: Sparkles,
    name: "Deep cleaning",
    text: "Beyond the surface. Detailed attention for hard-to-reach, often-forgotten places that need a fresh start.",
    tag: "Every detail matters",
  },
  {
    icon: Bug,
    name: "Fumigation & pest control",
    text: "Targeted pest treatments for your property, with clear preparation, aftercare and re-entry guidance.",
    tag: "Reclaim your comfort",
  },
];

const faqs = [
  [
    "Which areas do you serve?",
    "We are based in Dar es Salaam. Include your neighbourhood in the booking form so we can confirm availability for your location.",
  ],
  [
    "How much does fumigation cost?",
    "The price depends on the property size, pest type and treatment needed. Our calculator shows an illustrative estimate, not a confirmed quote. The team will confirm pricing after discussing your property.",
  ],
  [
    "Is pest treatment safe for children and pets?",
    "Tell us about children, pets and any sensitive occupants before treatment. Preparation and re-entry requirements vary by product and method; always follow the technician’s specific instructions.",
  ],
  [
    "Do I need to be home during the service?",
    "The team will agree on access with you. Some pest treatments require everyone to leave for a specified period. We will explain the requirements before your service is confirmed.",
  ],
  [
    "Can I arrange regular office cleaning?",
    "Yes, request office cleaning and the team can discuss a recurring schedule suited to your workplace. Availability and pricing are confirmed directly.",
  ],
  [
    "How do I book a service?",
    "Complete the booking request at the top of this page. Your request is securely saved for the team to review. Your selected date is a preference, not a confirmed appointment.",
  ],
];

function Brand() {
  return (
    <span className="brand-lockup">
      <span className="brand-mark" aria-hidden="true">
        V<span>✦</span>
      </span>
      <span className="brand-name">
        vin vinto<small>CLEANING & FUMIGATION</small>
      </span>
    </span>
  );
}

function Proof({ variant = "" }: { variant?: string }) {
  return (
    <div className={`proof-strip ${variant}`}>
      <span className="proof-title">THE VIN VINTO STANDARD</span>
      <div>
        <span>
          <ShieldCheck size={18} /> Care for your peace of mind
        </span>
        <span>
          <MapPin size={17} /> Locally focused in Dar es Salaam
        </span>
        <span>
          <LockKeyhole size={16} /> Your privacy comes first
        </span>
      </div>
    </div>
  );
}

function Booking() {
  const [error, setError] = useState("");
  const save = useServerFn(submitBooking);
  const mutation = useMutation({ mutationFn: save });
  return (
    <div className="booking-card" id="booking">
      <div className="booking-topline">
        <span className="booking-eyebrow">
          <span className="little-dot" /> REQUEST A BOOKING
        </span>
        <span>01 — 05</span>
      </div>
      <h2>Your fresh start<br />begins here.</h2>
      <p>Share a few details. We’ll take it from there.</p>
      {mutation.isSuccess ? (
        <div className="booking-success" role="status">
          <BadgeCheck size={46} />
          <h3>Your request is saved.</h3>
          <p>The team will review your request. Your appointment is not confirmed yet.</p>
          <button className="button secondary" onClick={() => mutation.reset()}>
            Make another request
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            const values = Object.fromEntries(new FormData(e.currentTarget));
            const parsed = bookingSchema.safeParse(values);
            if (!parsed.success) {
              setError(parsed.error.issues[0]?.message ?? "Please check your details.");
              return;
            }
            mutation.mutate({ data: parsed.data });
          }}
        >
          <div className="form-pair">
            <label>
              Your name
              <input name="name" placeholder="Full name" required minLength={2} maxLength={100} />
            </label>
            <label>
              Phone number
              <input type="tel" name="phone" placeholder="+255 ..." required maxLength={20} />
            </label>
          </div>
          <label>
            What can we help with?
            <select aria-label="What can we help with?" name="service" required defaultValue="">
              <option value="" disabled>
                Select a service
              </option>
              {services.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="form-pair">
            <label>
              Your location
              <input
                name="area"
                placeholder="Area in Dar es Salaam"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
            <label>
              Preferred date
              <span className="date-wrap">
                <input type="date" name="preferred_date" required aria-label="Preferred date" />
              </span>
            </label>
          </div>
          <label className="honeypot" aria-hidden="true">
            Leave this empty
            <input name="trap" tabIndex={-1} autoComplete="off" maxLength={200} />
          </label>
          {(error || mutation.isError) && (
            <p className="form-error" role="alert">
              {error ||
                (mutation.error instanceof Error ? mutation.error.message : "Please try again.")}
            </p>
          )}
          <button className="button primary full" disabled={mutation.isPending} type="submit">
            {mutation.isPending ? "Saving your request…" : "Request my booking"}
            <ArrowUpRight size={20} />
          </button>
          <div className="form-foot">
            <LockKeyhole size={12} /> Private details. No payment. No pressure.
          </div>
        </form>
      )}
    </div>
  );
}

function Calculator() {
  const [area, setArea] = useState(100);
  const [intensity, setIntensity] = useState<"standard" | "heavy">("standard");
  const estimate = fumigationEstimate(area, intensity);
  return (
    <div className="calculator-card reveal">
      <div className="calculator-controls">
        <span className="calculator-step">01 / YOUR SPACE</span>
        <label>
          Property size<span>{area} m²</span>
          <input
            aria-label="Property size"
            type="range"
            min="20"
            max="1000"
            step="10"
            value={area}
            onChange={(e) => setArea(Number(e.target.value))}
          />
        </label>
        <div className="range-labels">
          <span>20 m²</span>
          <span>1,000 m²</span>
        </div>
        <label>
          Treatment level
          <select
            aria-label="Treatment level"
            value={intensity}
            onChange={(e) => setIntensity(e.target.value === "heavy" ? "heavy" : "standard")}
          >
            <option value="standard">Standard treatment</option>
            <option value="heavy">Heavy infestation</option>
          </select>
        </label>
        <span className="calculator-note">
          <ShieldCheck size={18} /> A starting point, never a surprise quote.
        </span>
      </div>
      <div className="estimate">
        <span>02 / ILLUSTRATIVE ESTIMATE</span>
        <div>
          <small>TZS</small>
          <strong aria-live="polite">{estimate.toLocaleString("en-US")}</strong>
        </div>
        <p>
          Sample rates only: TZS 800/m², minimum TZS 60,000. Heavy treatment adds 40%. Not an
          official quote.
        </p>
        <a className="button primary full" href="#booking">
          Get a personalised quote <ArrowUpRight size={19} />
        </a>
      </div>
    </div>
  );
}

function Chat() {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  const hydrated = useHydrated();
  return (
    <div className="chat-container">
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Vin Vinto service assistant">
          <div className="chat-heading">
            <span className="chat-orb">
              <Sparkles size={23} />
            </span>
            <div>
              <strong>Vinto assistant</strong>
              <small>Your fresh-start guide</small>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat">
              <X size={19} />
            </button>
          </div>
          <p>Hello! A cleaner space is one step away. What can I help you with?</p>
          <small className="chat-disclaimer">Quick answers, not a live agent.</small>
          {["Explore services", "Fumigation pricing", "Make a booking"].map((q, i) => (
            <button
              className="chat-question"
              key={q}
              onClick={() =>
                setAnswer(
                  i === 0
                    ? "We offer home, office and deep cleaning, plus fumigation and pest control in Dar es Salaam."
                    : i === 1
                      ? "Use our calculator for an illustrative estimate. The team confirms your actual price after discussing the property and pests."
                      : "Fill in the booking form with your name, phone, area and preferred date. A request is not a confirmed appointment.",
                )
              }
            >
              {q}
              <ArrowUpRight size={15} />
            </button>
          ))}
          {answer && (
            <p className="chat-answer" aria-live="polite">
              {answer}
            </p>
          )}
          <a href="#booking" className="chat-book" onClick={() => setOpen(false)}>
            Request a booking <ArrowRight size={16} />
          </a>
        </div>
      )}
      {hydrated && (
        <button
          className="chat-launch"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Hide service assistant" : "Open service assistant"}
        >
          <span className="chat-label">Let’s talk clean</span>
          <span className="chat-orb">
            {open ? <X size={26} /> : <MessageCircle size={29} />}
            <i />
          </span>
        </button>
      )}
    </div>
  );
}

function Home() {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div id="top">
      <div className="topbar">
        <span>
          <MapPin size={13} /> Dar es Salaam, Tanzania
        </span>
        <span>Homes · Workplaces · Pest control</span>
        <span>
          Make room for living <Sparkles size={13} />
        </span>
      </div>
      <header className="header">
        <a href="#top" className="brand" aria-label="Vin Vinto home">
          <Brand />
        </a>
        <nav className={menu ? "nav mobile-open" : "nav"} aria-label="Main navigation">
          {[
            ["Services", "services"],
            ["Our approach", "about"],
            ["Private showcase", "work"],
            ["Journal", "insights"],
            ["FAQs", "faq"],
          ].map(([title, id]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
              {title}
            </a>
          ))}
        </nav>
        <a href="#booking" className="button light nav-book">
          Book a service <ArrowUpRight size={17} />
        </a>
        <button
          className="menu-button"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <section className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-layout">
            <div className="hero-copy">
              <span className="eyebrow hero-eyebrow">
                <span className="little-dot" /> YOUR SPACE. OUR CRAFT.
              </span>
              <h1>
                Clean space.<br />
                <em>Clear mind.</em>
              </h1>
              <p className="hero-intro">
                Considered cleaning and fumigation for the spaces where life happens. Serving homes
                and businesses across Dar es Salaam.
              </p>
              <div className="hero-actions">
                <a href="#services" className="button light">
                  Find your fresh start <ArrowDown size={18} />
                </a>
                <span className="hero-note">
                  <ShieldCheck size={22} /> Careful service.<br />Clear guidance.
                </span>
              </div>
              <div className="hero-visual">
                <img
                  src={cleaning.url}
                  width="1792"
                  height="1008"
                  fetchPriority="high"
                  alt="Cleaning professional caring for a sunlit living room"
                />
                <div className="hero-image-shade" />
                <div className="photo-badge">
                  <span>LESS MESS.</span>
                  <strong>More living.</strong>
                </div>
                <div className="orbit-stamp" aria-hidden="true">
                  <svg viewBox="0 0 120 120">
                    <defs>
                      <path id="orbit" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
                    </defs>
                    <text>
                      <textPath href="#orbit">FRESH SPACE • CLEAR MIND • </textPath>
                    </text>
                  </svg>
                  <Sparkles size={27} />
                </div>
              </div>
            </div>
            <div className="hero-booking">
              <Booking />
              <div className="hero-assurance">
                <span><Check size={15} /> Tailored to your space</span>
                <span><Clock3 size={15} /> A date that works for you</span>
              </div>
            </div>
          </div>
          <div className="hero-footnote">
            <span>VIN VINTO / DAR ES SALAAM</span>
            <span>Scroll to feel the difference <ArrowDown size={14} /></span>
          </div>
        </section>

        <div className="moving-ribbon" aria-label="Cleaning, fumigation, homes and workplaces">
          <div>
            <span>CLEAN HOMES</span><i>✦</i><span>BRIGHTER WORKPLACES</span><i>✦</i>
            <span>TARGETED PEST CONTROL</span><i>✦</i><span>MORE ROOM FOR LIVING</span><i>✦</i>
            <span aria-hidden="true">CLEAN HOMES</span><i aria-hidden="true">✦</i>
            <span aria-hidden="true">BRIGHTER WORKPLACES</span><i aria-hidden="true">✦</i>
            <span aria-hidden="true">TARGETED PEST CONTROL</span><i aria-hidden="true">✦</i>
            <span aria-hidden="true">MORE ROOM FOR LIVING</span><i aria-hidden="true">✦</i>
          </div>
        </div>

        <section id="services" className="section services-section">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">WHAT WE DO / 01</span>
              <h2>The art of a<br /><em>well-kept space.</em></h2>
            </div>
            <p>
              One thoughtful team. Four ways to feel better<br />
              in the place you live or work.
            </p>
          </div>
          <div className="service-grid">
            {serviceCards.map((s, i) => (
              <a href="#booking" className="service-card reveal" key={s.name}>
                <div className="service-card-top">
                  <span className="service-number">0{i + 1}</span>
                  <span className="service-icon"><s.icon size={30} strokeWidth={1.5} /></span>
                </div>
                <span className="service-tag">{s.tag}</span>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <span className="service-link">
                  Request this service
                  <span><ArrowUpRight size={21} /></span>
                </span>
              </a>
            ))}
          </div>
          <div className="section-proof">
            <BadgeCheck size={18} />
            <span>Care you can see. Details you can feel.</span>
            <span className="proof-pending">Verified customer reviews coming soon</span>
          </div>
        </section>

        <section id="about" className="about-section">
          <div className="about-word" aria-hidden="true">CARE</div>
          <div className="about-image reveal">
            <img
              src={pest.url}
              width="1792"
              height="1008"
              loading="lazy"
              alt="Pest-control technician working at a tropical property"
            />
            <div className="image-caption">
              <ShieldCheck size={27} />
              <span>Your peace of mind.<br /><strong>Our daily purpose.</strong></span>
            </div>
            <span className="vertical-caption">DAR ES SALAAM / TANZANIA</span>
          </div>
          <div className="about-copy reveal">
            <span className="eyebrow">THE VIN VINTO DIFFERENCE / 02</span>
            <h2>Not just cleaner.<br /><em>More cared for.</em></h2>
            <p>
              We believe a clean space changes how you feel. Our approach goes beyond a checklist —
              it means listening, showing care and getting the small details right.
            </p>
            {[
              [ShieldCheck, "Thoughtful, professional care", "A service plan built around your property and your needs."],
              [Leaf, "The right approach for your space", "Suitable products, careful methods and clear aftercare guidance."],
              [MapPin, "Local knowledge. Personal attention.", "Based in Dar es Salaam, focused on the people and spaces here."],
            ].map(([Icon, title, text], index) => {
              const I = Icon as typeof ShieldCheck;
              return (
                <div className="value" key={String(title)}>
                  <span className="value-number">0{index + 1}</span>
                  <span className="value-icon"><I size={22} /></span>
                  <div><h3>{String(title)}</h3><p>{String(text)}</p></div>
                </div>
              );
            })}
            <a href="#booking" className="text-link">
              Experience the difference <ArrowUpRight size={18} />
            </a>
          </div>
        </section>
        <Proof variant="dark-proof" />

        <section id="work" className="section work-section">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">PRIVATE SHOWCASE / 03</span>
              <h2>Spaces, transformed.<br /><em>Identities, protected.</em></h2>
            </div>
            <div>
              <p>A glimpse of the environments we care for.<br />Client company names always stay private.</p>
              <span className="sample-note">Illustrative showcases · not verified client projects</span>
            </div>
          </div>
          <div className="portfolio-grid">
            {[
              ["Residential care", "A fresh start at home", cleaning.url, "01"],
              ["Commercial care", "Room for better work", cleaning.url, "02"],
              ["Pest control", "Comfort without compromise", pest.url, "03"],
            ].map(([tag, title, img, number], i) => (
              <div className={`portfolio-card reveal portfolio-${i}`} key={title}>
                <img src={img} width="1792" height="1008" loading="lazy" alt={title} />
                <span className="portfolio-tag"><LockKeyhole size={12} /> {tag}</span>
                <span className="portfolio-number">{number}</span>
                <div>
                  <span>DAR ES SALAAM · PRIVATE CLIENT</span>
                  <h3>{title}</h3>
                  <span className="portfolio-arrow"><ArrowUpRight size={23} /></span>
                </div>
              </div>
            ))}
          </div>
          <div className="section-proof">
            <LockKeyhole size={18} />
            <span>Real care should never come at the cost of your privacy.</span>
          </div>
        </section>

        <section className="calculator-section" id="calculator">
          <div className="calculator-copy reveal">
            <span className="eyebrow">FUMIGATION CALCULATOR / 04</span>
            <h2>Plan with<br /><em>a little clarity.</em></h2>
            <p>
              Explore a sample fumigation budget in seconds. Adjust your property size and treatment
              level to see how the illustrative estimate changes.
            </p>
          </div>
          <Calculator />
        </section>
        <Proof />

        <section className="process-section section">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">HOW IT WORKS / 05</span>
              <h2>Simple from<br /><em>the very start.</em></h2>
            </div>
            <p>Three clear steps between you<br />and a space that feels lighter.</p>
          </div>
          <div className="steps">
            {[
              ["01", "Tell us about your space", "Choose your service and share a few details through our booking form."],
              ["02", "Let’s make a plan", "We review your needs and confirm the scope, price and availability with you."],
              ["03", "Enjoy the difference", "Leave the agreed service to the team and look forward to a fresher space."],
            ].map(([n, title, text]) => (
              <div className="step reveal" key={n}>
                <span>{n}</span>
                <div className="step-dot" />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="section-proof">
            <Check size={18} />
            <span>Your needs first. Your appointment confirmed directly.</span>
          </div>
        </section>

        <section className="insights-section section" id="insights">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">THE CLEAN LIVING JOURNAL / 06</span>
              <h2>Good spaces begin<br /><em>with good habits.</em></h2>
            </div>
            <p>Practical notes on cleaning and pest control.<br />Made for everyday life.</p>
          </div>
          <div className="blog-grid">
            {articles.map((a, i) => (
              <Link
                className={`blog-card blog-card-${i} reveal`}
                key={a.slug}
                to="/journal/$slug"
                params={{ slug: a.slug }}
              >
                <div className="blog-image">
                  <img
                    src={a.image === "clean" ? cleaning.url : pest.url}
                    width="1792"
                    height="1008"
                    loading="lazy"
                    alt=""
                  />
                  <span><ArrowUpRight size={22} /></span>
                  <small>0{i + 1}</small>
                </div>
                <div className="blog-copy">
                  <span className="blog-category">{a.category}</span>
                  <h3>{a.title}</h3>
                  <span className="blog-read">{a.read}<MoveRight size={18} /></span>
                </div>
              </Link>
            ))}
          </div>
          <div className="section-proof">
            <Leaf size={18} />
            <span>Small everyday habits. A lasting difference.</span>
          </div>
        </section>

        <section className="faq-section section" id="faq">
          <div className="faq-intro reveal">
            <span className="eyebrow">NEED TO KNOW / 07</span>
            <h2>A little more<br /><em>peace of mind.</em></h2>
            <p>Good questions deserve clear answers. Here’s what to know before your fresh start.</p>
            <a href="#booking" className="text-link">Ask us when you book <ArrowUpRight size={18} /></a>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a], i) => (
              <details key={q} className="faq-item" open={i === 0}>
                <summary><span>0{i + 1}</span>{q}<ChevronDown size={20} /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <Proof variant="cream" />

        <section className="closing-cta">
          <div className="cta-orbit" aria-hidden="true">✦</div>
          <span className="eyebrow">YOUR SPACE DESERVES THIS. SO DO YOU.</span>
          <h2>Ready to feel<br /><em>the difference?</em></h2>
          <p>A cleaner home. A brighter workplace. More room for what matters.</p>
          <a href="#booking" className="button primary">
            Book your fresh start <ArrowUpRight size={20} />
          </a>
          <span className="cta-side-note">DAR ES SALAAM · TANZANIA</span>
        </section>
      </main>
      <footer>
        <div className="footer-top">
          <a href="#top" className="brand"><Brand /></a>
          <h2>Clean spaces.<br /><em>Healthy living.</em></h2>
          <a href="#booking" className="footer-circle" aria-label="Request a booking"><ArrowUpRight size={32} /></a>
        </div>
        <div className="footer-main">
          <p>Considered cleaning and fumigation<br />for homes and workplaces in<br />Dar es Salaam, Tanzania.</p>
          <div><strong>Explore</strong><a href="#services">Our services</a><a href="#about">Our approach</a><a href="#work">Private showcase</a></div>
          <div><strong>Discover</strong><a href="#insights">Clean living journal</a><a href="#calculator">Fumigation estimate</a><a href="#faq">Frequently asked questions</a></div>
          <div><strong>Start here</strong><a href="#booking">Request a booking</a><span>Your preferred date is confirmed directly.</span></div>
        </div>
        <div className="footer-bottom">
          <span>© {2026} Vin Vinto. All rights reserved.</span>
          <span>Made with care. For the spaces you love.</span>
          <a href="#top">Back to top <ArrowUpRight size={13} /></a>
        </div>
      </footer>
      <Chat />
    </div>
  );
}
