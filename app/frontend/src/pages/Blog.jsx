import { createPortal } from "react-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, X, Clock, Calendar, ArrowUpRight, Eye } from "lucide-react";
import axios from "axios";
import { Page } from "@/components/Page";
import { PageTitle, Reveal, EASE } from "@/components/motion";
import { GlowCard, Eyebrow } from "@/components/ui-kit";
import { API } from "@/lib/lenis";
import { BLOGS } from "@/data/content";

// ─── Blog overlay ────────────────────────────────────────────────────────────

const BlogOverlay = ({ post, section, onClose }) => {
  if (!post) return null;
  return createPortal(
    <AnimatePresence>
      <motion.div
        key="overlay-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[60] bg-canvas/80 backdrop-blur-md"
        onClick={onClose}
      />
      <motion.div
        key="overlay-panel"
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 240, damping: 24 }}
        className="fixed inset-x-4 top-[5vh] bottom-[5vh] z-[61] max-w-3xl mx-auto overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <GlowCard className="h-full flex flex-col">
          <div className="shrink-0 flex items-start justify-between gap-4 p-7 md:p-10 pb-5 border-b border-line/30">
            <div>
              <Eyebrow className="mb-2">{section}</Eyebrow>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-fg leading-snug">{post.title}</h2>
              <div className="mt-3 flex items-center gap-4 text-dim text-sm font-mono flex-wrap">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{post.date}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{post.readTime} read</span>
                {post._views > 0 && (
                  <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" />{post._views} views</span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="shrink-0 w-10 h-10 grid place-items-center rounded-full border border-line/60 text-fg transition-colors duration-300 hover:bg-fg hover:text-canvas mt-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div data-lenis-prevent className="flex-1 overflow-y-auto p-7 md:p-10 pt-6 space-y-5 text-lg text-ink leading-relaxed">
            {post.content.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </GlowCard>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

// ─── Accordion section ───────────────────────────────────────────────────────

const Section = ({ section, description, posts, img, index, onOpen }) => {
  const [open, setOpen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  return (
    <Reveal>
      <div className="border border-line/40 rounded-2xl overflow-hidden">

        {/* ── Header row (image backdrop) ── */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="relative w-full text-left group"
          style={{ minHeight: "160px" }}
        >
          {/* Base card background */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(var(--c-card) / 0.72), rgb(var(--c-card) / 0.45))" }} />

          {/* Image — right 45%, fades to left */}
          {!imgErr && (
            <div className="absolute inset-y-0 right-0 w-[45%]">
              <img
                src={img}
                alt=""
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
                style={{ opacity: imgLoaded ? 0.55 : 0, transition: "opacity 0.6s ease" }}
              />
            </div>
          )}

          {/* Gradient blend: card colour → transparent, covering image edge */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to right, rgb(var(--c-card)) 35%, rgb(var(--c-card) / 0.75) 58%, rgb(var(--c-card) / 0.15) 80%, transparent 100%)",
            }}
          />

          {/* Hover glow overlay */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{ background: "radial-gradient(600px circle at 20% 50%, rgb(var(--c-accent) / 0.07), transparent 60%)" }}
          />

          {/* Text content — all on the left, safe from the image */}
          <div className="relative z-10 flex items-start gap-5 px-7 md:px-10 py-8 max-w-[58%]">
            <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-accent/60 mt-1.5 shrink-0">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-fg group-hover:text-accent transition-colors duration-300 leading-tight">
                {section}
              </h2>
              <p className="mt-2 text-dim text-base leading-relaxed">{description}</p>
              <div className="mt-4 flex items-center gap-2 text-dim">
                <span className="font-mono text-xs">
                  {posts.length} {posts.length === 1 ? "post" : "posts"}
                </span>
                <span className="text-dim/40">·</span>
                <span className="font-mono text-xs">{open ? "collapse" : "expand"}</span>
                <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE }}>
                  <ChevronDown className="w-4 h-4" />
                </motion.div>
              </div>
            </div>
          </div>
        </button>

        {/* ── Expandable newspaper-card grid ── */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              style={{ overflow: "hidden" }}
            >
              <div className="border-t border-line/30 p-6 md:p-7">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {posts.map((post, j) => (
                    <motion.button
                      key={post.slug}
                      type="button"
                      onClick={() => onOpen(post, section)}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: EASE, delay: j * 0.06 }}
                      whileHover={{ y: -4 }}
                      className="text-left border border-line/40 rounded-xl p-5 group hover:border-accent/60 transition-colors duration-300 bg-pill/20 hover:bg-card/50 flex flex-col gap-3"
                      style={{ minHeight: "220px" }}
                    >
                      {/* Byline */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent/70">{post.date}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-dim/40 group-hover:text-accent transition-colors duration-300 shrink-0" />
                      </div>

                      {/* Headline */}
                      <div>
                        <div className="h-px w-full bg-line/40 mb-3" />
                        <h3 className="font-display font-bold text-base md:text-lg text-fg group-hover:text-accent transition-colors duration-300 leading-snug">
                          {post.title}
                        </h3>
                      </div>

                      {/* Excerpt */}
                      <p className="text-dim text-[13px] leading-relaxed line-clamp-3 flex-1">{post.excerpt}</p>

                      {/* Decorative paragraph lines — newspaper body-text feel */}
                      <div className="space-y-1.5 mt-auto">
                        <div className="h-[5px] rounded-full bg-fg/8 w-full" />
                        <div className="h-[5px] rounded-full bg-fg/8 w-10/12" />
                        <div className="h-[5px] rounded-full bg-fg/8 w-full" />
                        <div className="h-[5px] rounded-full bg-fg/8 w-8/12" />
                        <div className="h-[5px] rounded-full bg-fg/8 w-11/12" />
                      </div>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-1 border-t border-line/20">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-dim/50" />
                          <span className="font-mono text-[10px] text-dim/60">{post.readTime} read</span>
                        </div>
                        {post._views > 0 && (
                          <div className="flex items-center gap-1">
                            <Eye className="w-3 h-3 text-dim/50" />
                            <span className="font-mono text-[10px] text-dim/60">{post._views}</span>
                          </div>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
};

// ─── Page ────────────────────────────────────────────────────────────────────

const LS_KEY = (slug) => `blog_viewed_${slug}`;

export default function Blog() {
  const [activePost, setActivePost] = useState(null);
  const [activeSection, setActiveSection] = useState("");
  const [views, setViews] = useState({});

  // Fetch all view counts once on mount
  useEffect(() => {
    axios.get(`${API}/blog/views`).then((r) => setViews(r.data)).catch(() => {});
  }, []);

  // Inject live _views into each post object for the cards / overlay
  const blogsWithViews = BLOGS.map((b) => ({
    ...b,
    posts: b.posts.map((p) => ({ ...p, _views: views[p.slug] || 0 })),
  }));

  const openPost = (post, section) => {
    const withViews = { ...post, _views: views[post.slug] || 0 };
    setActivePost(withViews);
    setActiveSection(section);
    // Increment only once per browser session per slug
    if (!localStorage.getItem(LS_KEY(post.slug))) {
      axios.post(`${API}/blog/view/${post.slug}`)
        .then((r) => {
          localStorage.setItem(LS_KEY(post.slug), "1");
          setViews((v) => ({ ...v, [post.slug]: r.data.views }));
          setActivePost((p) => p ? { ...p, _views: r.data.views } : p);
        })
        .catch(() => {});
    }
  };
  const closePost = () => { setActivePost(null); setActiveSection(""); };

  return (
    <Page testId="blog-page">
      <section className="container-x text-center">
        <PageTitle testId="blog-title" lines={["Writing is thinking.", "Out loud."]} />
        <Reveal delay={1} className="mt-10 max-w-3xl mx-auto space-y-4 text-lg md:text-xl text-ink leading-relaxed">
          <p>
            If you have made it to this page then I believe you had read through atleast a bit of the rest of my portfolio. You also would have figured out by now that I am somewhat of a chatterbox when it comes to writing. Hence, Here I am. The overarching Idea is this - a blog that documents how I see the world, how I learn, what I build, and the experiences that have shaped me. 
          </p>
          <p className="text-dim">
            Instead of a random clutter, I decided I would cluster my blogs into 4 main categories. Pick a section below and open any post. I will keep adding to these over time.
          </p>
        </Reveal>
      </section>

      <section className="container-x mt-20 max-w-4xl mx-auto space-y-4">
        {blogsWithViews.map((b, i) => (
          <Section
            key={b.section}
            index={i}
            section={b.section}
            description={b.description}
            posts={b.posts}
            img={b.img}
            onOpen={openPost}
          />
        ))}
      </section>

      <BlogOverlay post={activePost} section={activeSection} onClose={closePost} />
    </Page>
  );
}
