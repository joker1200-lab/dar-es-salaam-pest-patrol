import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { articles } from "@/lib/articles";
import cleaning from "@/assets/cleaning.asset.json";
import pest from "@/assets/fumigation.asset.json";
export const Route = createFileRoute("/journal/$slug")({
  beforeLoad: ({ params }) => {
    if (!articles.some((a) => a.slug === params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const a = articles.find((a) => a.slug === params.slug);
    return {
      meta: [
        { title: `${a?.title ?? "Article not found"} | Vin Vinto Journal` },
        {
          name: "description",
          content: a?.intro ?? "Vin Vinto cleaning and pest control journal.",
        },
        { property: "og:title", content: a?.title ?? "Vin Vinto Journal" },
        { property: "og:description", content: a?.intro ?? "Cleaning and pest control advice." },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="article">
      <h1>Article not found</h1>
      <Link to="/">Back home</Link>
    </div>
  ),
  component: Article,
});
function Article() {
  const { slug } = Route.useParams();
  const a = articles.find((item) => item.slug === slug);
  if (!a) return null;
  return (
    <main className="article">
      <Link to="/" className="text-link">
        <ArrowLeft size={18} /> Back to Vin Vinto
      </Link>
      <span className="eyebrow">THE CLEAN LIVING JOURNAL · {a.read}</span>
      <h1>{a.title}</h1>
      <p className="article-intro">{a.intro}</p>
      <img
        src={a.image === "clean" ? cleaning.url : pest.url}
        width="1792"
        height="1008"
        fetchPriority="high"
        alt="Professional property care"
      />
      {a.sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <div className="article-end">
        <h2>Ready for a fresh start?</h2>
        <Link to="/" hash="booking" className="button primary">
          Request a booking <ArrowUpRight size={19} />
        </Link>
      </div>
    </main>
  );
}
