import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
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
  CalendarDays,
  MoveRight,
  LockKeyhole,
  BadgeCheck,
} from "lucide-react";
import cleaning from "@/assets/cleaning.asset.json";
import pest from "@/assets/fumigation.asset.json";
import { bookingSchema, services, fumigationEstimate } from "@/lib/booking";
import { submitBooking } from "@/lib/booking.functions";
import { articles } from "@/lib/articles";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vin Vinto | A cleaner space. A better life." },
      {
        name: "description",
        content:
          "Cleaning and fumigation services for homes and businesses in Dar es Salaam. Request a booking with Vin Vinto.",
      },
      { property: "og:title", content: "Vin Vinto | Cleaning & Fumigation" },
      {
        property: "og:description",
        content: "Thoughtful care for your home, workplace and peace of mind in Dar es Salaam.",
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
    text: "From everyday refreshes to a spotless new beginning. A little care for every corner.",
    tag: "A home that feels like home",
  },
  {
    icon: Building2,
    name: "Office cleaning",
    text: "Welcoming spaces, focused teams. Professional cleaning that works around your business.",
    tag: "Make a great first impression",
  },
  {
    icon: Sparkles,
    name: "Deep cleaning",
    text: "Beyond the surface. Detailed attention for those hard-to-reach and often-forgotten places.",
    tag: "The details make the difference",
  },
  {
    icon: Bug,
    name: "Fumigation & pest control",
    text: "Targeted pest treatments for your property, with clear preparation and aftercare guidance.",
    tag: "Take back your peace of mind",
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
function Proof({ variant = "" }: { variant?: string }) {
  return (
    <div className={`proof-strip ${variant}`}>
      <span>
        <ShieldCheck size={19} /> Care for your peace of mind
      </span>
      <span>
        <MapPin size={18} /> Locally focused in Dar es Salaam
      </span>
      <span>
        <LockKeyhole size={17} /> Your privacy comes first
      </span>
    </div>
  );
}
function Booking() {
  const [error, setError] = useState("");
  const save = useServerFn(submitBooking);
  const mutation = useMutation({ mutationFn: save });
  return (
    <div className="booking-card" id="booking">
      <div className="booking-eyebrow">
        <span className="little-dot" /> LET’S MAKE IT SPOTLESS
      </div>
      <h2>Book your fresh start.</h2>
      <p>Tell us what you need. We’ll take it from here.</p>
      {mutation.isSuccess ? (
        <div className="booking-success" role="status">
          <BadgeCheck size={42} />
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
            {mutation.isPending ? "Saving your request…" : "Request a booking"}
            <ArrowUpRight size={20} />
          </button>
          <div className="form-foot">
            <LockKeyhole size={12} /> Your details stay private. No payment required.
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
    <div className="calculator-card">
      <div className="calculator-controls">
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
      </div>
      <div className="estimate">
        <span>ILLUSTRATIVE ESTIMATE</span>
        <div>
          <small>TZS</small> <strong aria-live="polite">{estimate.toLocaleString("en-US")}</strong>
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
    <div>
      <div className="topbar">
        <span>
          <MapPin size={13} /> Proudly serving Dar es Salaam, Tanzania
        </span>
        <span>
          Clean spaces. Healthy living. <Sparkles size={13} />
        </span>
      </div>
      <header className="header">
        <a href="#" className="brand" aria-label="Vin Vinto home">
          <span className="brand-mark">
            v<span>✦</span>
          </span>
          <span>
            vin vinto<small>CLEANING & FUMIGATION</small>
          </span>
        </a>
        <nav className={menu ? "nav mobile-open" : "nav"} aria-label="Main navigation">
          {[
            ["Services", "services"],
            ["Why Vin Vinto", "about"],
            ["Our work", "work"],
            ["Insights", "insights"],
            ["FAQs", "faq"],
          ].map(([title, id]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>
              {title}
            </a>
          ))}
        </nav>
        <a href="#booking" className="button primary nav-book">
          Book a service
          <ArrowUpRight size={17} />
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
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="little-dot" /> YOUR SPACE. OUR CARE.
            </span>
            <h1>
              A cleaner space.
              <br />A{" "}
              <span>
                better life.
                <svg viewBox="0 0 330 18" aria-hidden="true">
                  <path d="M3 12 Q170 -6 325 10" />
                </svg>
              </span>
            </h1>
            <p>
              Expert cleaning and fumigation for homes and businesses in Dar es Salaam. We handle
              the mess, so you can enjoy what matters.
            </p>
            <div className="hero-actions">
              <a href="#services" className="button primary">
                Discover our services <ArrowUpRight size={19} />
              </a>
              <span className="hero-note">
                <ShieldCheck size={22} /> Thoughtful service.
                <br />A fresh perspective.
              </span>
            </div>
            <div className="hero-signature">
              <span className="mini-icon">
                <Leaf size={18} />
              </span>{" "}
              A fresh start for every kind of space.
            </div>
          </div>
          <div className="hero-visual">
            <img
              src={cleaning.url}
              width="1792"
              height="1008"
              fetchPriority="high"
              alt="Cleaning professional caring for a sunlit living room"
            />
            <div className="photo-badge">
              <span>
                <Sparkles size={23} />
              </span>
              <div>
                Clean feels good.<small>Leave the details to us.</small>
              </div>
            </div>
            <span className="hero-image-label">A LITTLE CARE. A BIG DIFFERENCE.</span>
          </div>
          <div className="hero-bottom">
            <div className="hero-bottom-copy">
              <span className="small-label">LESS MESS. MORE LIVING.</span>
              <h2>
                Good days begin
                <br />
                with a <em>fresh space.</em>
              </h2>
              <p>
                A home you love coming back to. An office you’re proud to welcome people into. A
                space that simply feels right.
              </p>
              <div className="check-lines">
                <span>
                  <Check size={17} /> Cleaning tailored to your needs
                </span>
                <span>
                  <Check size={17} /> Clear guidance, from start to finish
                </span>
                <span>
                  <Check size={17} /> Homes, offices & commercial spaces
                </span>
              </div>
            </div>
            <Booking />
          </div>
        </section>
        <Proof />
        <section id="services" className="section">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">WHAT WE DO</span>
              <h2>
                Every space deserves
                <br />a little <em>extra care.</em>
              </h2>
            </div>
            <p>
              One team. A full range of services.
              <br />
              Find the right fresh start for your space.
            </p>
          </div>
          <div className="service-grid">
            {serviceCards.map((s, i) => (
              <a href="#booking" className="service-card reveal" key={s.name}>
                <div className="service-card-top">
                  <span className="service-icon">
                    <s.icon size={27} />
                  </span>
                  <span className="service-number">0{i + 1}</span>
                </div>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <span className="service-link">
                  Explore service
                  <ArrowUpRight size={19} />
                </span>
              </a>
            ))}
          </div>
          <div className="section-proof">
            <BadgeCheck size={17} />
            <span>Care you can see. Details you can feel.</span>
            <span className="proof-pending">Verified customer reviews coming soon</span>
          </div>
        </section>
        <section id="about" className="about-section">
          <div className="about-image reveal">
            <img
              src={pest.url}
              width="1792"
              height="1008"
              loading="lazy"
              alt="Pest-control technician working at a tropical property"
            />
            <div className="image-caption">
              <ShieldCheck size={28} />
              <span>
                Your peace of mind.
                <br />
                <strong>Our daily purpose.</strong>
              </span>
            </div>
          </div>
          <div className="about-copy reveal">
            <span className="eyebrow">THE VIN VINTO DIFFERENCE</span>
            <h2>
              Not just cleaner.
              <br />
              <em>More cared for.</em>
            </h2>
            <p>
              We believe a clean space changes how you feel. That’s why our approach is about more
              than a checklist — it’s about listening, showing care and getting the details right.
            </p>
            {[
              [
                ShieldCheck,
                "Thoughtful, professional care",
                "A service plan built around your property and your needs.",
              ],
              [
                Leaf,
                "The right approach for your space",
                "Suitable products, careful methods and clear aftercare guidance.",
              ],
              [
                MapPin,
                "Local knowledge. Personal attention.",
                "Based in Dar es Salaam, with a focus on the people and spaces here.",
              ],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof ShieldCheck;
              return (
                <div className="value" key={String(title)}>
                  <span>
                    <I size={23} />
                  </span>
                  <div>
                    <h3>{String(title)}</h3>
                    <p>{String(text)}</p>
                  </div>
                </div>
              );
            })}
            <a href="#booking" className="text-link">
              Experience the difference <ArrowUpRight size={18} />
            </a>
          </div>
        </section>
        <Proof variant="cream" />
        <section id="work" className="section">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">SPACES, TRANSFORMED</span>
              <h2>
                The care behind
                <br />
                <em>the clean.</em>
              </h2>
            </div>
            <div>
              <p>
                A glimpse of the spaces we care for.
                <br />
                Client identities always stay private.
              </p>
              <span className="sample-note">
                Illustrative showcases · not verified client projects
              </span>
            </div>
          </div>
          <div className="portfolio-grid">
            {[
              ["Residential care", "A fresh start at home", cleaning.url],
              ["Commercial care", "Room for better work", cleaning.url],
              ["Pest control", "Comfort without compromise", pest.url],
            ].map(([tag, title, img], i) => (
              <div className={`portfolio-card reveal portfolio-${i}`} key={title}>
                <img src={img} width="1792" height="1008" loading="lazy" alt={title} />
                <span className="portfolio-tag">{tag}</span>
                <div>
                  <span>DAR ES SALAAM</span>
                  <h3>{title}</h3>
                  <span className="portfolio-arrow">
                    <ArrowUpRight size={22} />
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="section-proof">
            <LockKeyhole size={17} />
            <span>Real care should never come at the cost of your privacy.</span>
          </div>
        </section>
        <section className="calculator-section" id="calculator">
          <div className="calculator-copy reveal">
            <span className="eyebrow">A LITTLE CLARITY, UP FRONT</span>
            <h2>
              A pest-free space.
              <br />
              <em>What could it cost?</em>
            </h2>
            <p>
              Get an idea of your fumigation budget in seconds. Adjust your property size and
              treatment level to explore a sample estimate.
            </p>
            <span className="calculator-note">
              <ShieldCheck size={18} /> No hidden commitment. Just a starting point.
            </span>
          </div>
          <Calculator />
        </section>
        <Proof />
        <section className="process-section section">
          <div className="center-heading reveal">
            <span className="eyebrow">SIMPLE FROM THE START</span>
            <h2>
              Your fresh start.
              <br />
              <em>In three easy steps.</em>
            </h2>
          </div>
          <div className="steps">
            {[
              [
                "01",
                "Tell us about your space",
                "Choose your service and share a few details through our booking form.",
              ],
              [
                "02",
                "Let’s make a plan",
                "We review your needs and confirm the scope, price and availability with you.",
              ],
              [
                "03",
                "Enjoy the difference",
                "Leave the agreed service to the team and look forward to a fresher space.",
              ],
            ].map(([n, title, text]) => (
              <div className="step reveal" key={n}>
                <span>{n}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="section-proof">
            <Check size={17} />
            <span>Your needs first. Your appointment confirmed directly.</span>
          </div>
        </section>
        <section className="insights-section section" id="insights">
          <div className="section-heading reveal">
            <div>
              <span className="eyebrow">THE CLEAN LIVING JOURNAL</span>
              <h2>
                A little know-how.
                <br />
                <em>A healthier space.</em>
              </h2>
            </div>
            <p>
              Practical tips from the world of cleaning
              <br />
              and pest control. Made for everyday life.
            </p>
          </div>
          <div className="blog-grid">
            {articles.map((a, i) => (
              <Link
                className="blog-card reveal"
                key={a.slug}
                to="/journal/$slug"
                params={{ slug: a.slug }}
              >
                <div className={`blog-image blog-image-${i}`}>
                  <img
                    src={a.image === "clean" ? cleaning.url : pest.url}
                    width="1792"
                    height="1008"
                    loading="lazy"
                    alt=""
                  />
                  <span>
                    <ArrowUpRight size={21} />
                  </span>
                </div>
                <span className="blog-category">{a.category}</span>
                <h3>{a.title}</h3>
                <span className="blog-read">
                  {a.read}
                  <MoveRight size={17} />
                </span>
              </Link>
            ))}
          </div>
          <div className="section-proof">
            <Leaf size={17} />
            <span>Small everyday habits. A lasting difference.</span>
          </div>
        </section>
        <section className="faq-section section" id="faq">
          <div className="faq-intro reveal">
            <span className="eyebrow">GOOD QUESTIONS. CLEAR ANSWERS.</span>
            <h2>
              Wondering
              <br />
              <em>about something?</em>
            </h2>
            <p>Here are a few things you might like to know before your fresh start.</p>
            <a href="#booking" className="text-link">
              Ask us when you book <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details key={q} className="faq-item">
                <summary>
                  {q}
                  <ChevronDown size={19} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <Proof variant="cream" />
        <section className="closing-cta">
          <span className="cta-spark" aria-hidden="true">
            ✦
          </span>
          <span className="eyebrow">LET’S MAKE ROOM FOR BETTER</span>
          <h2>
            Your space deserves this.
            <br />
            <em>So do you.</em>
          </h2>
          <p>A cleaner home. A fresher office. A little more peace of mind.</p>
          <a href="#booking" className="button light">
            Book your fresh start <ArrowUpRight size={20} />
          </a>
        </section>
      </main>
      <footer>
        <div className="footer-main">
          <a href="#" className="brand">
            <span className="brand-mark">
              v<span>✦</span>
            </span>
            <span>
              vin vinto<small>CLEANING & FUMIGATION</small>
            </span>
          </a>
          <p>
            Clean spaces. Healthy living.
            <br />
            Dar es Salaam, Tanzania.
          </p>
          <div>
            <strong>Explore</strong>
            <a href="#services">Our services</a>
            <a href="#work">Our work</a>
            <a href="#insights">Our journal</a>
          </div>
          <div>
            <strong>Let’s connect</strong>
            <a href="#booking">Request a booking</a>
            <a href="#calculator">Fumigation estimate</a>
            <a href="#faq">Frequently asked questions</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {2026} Vin Vinto. All rights reserved.</span>
          <span>Made with care. For the spaces you love.</span>
        </div>
      </footer>
      <Chat />
    </div>
  );
}
