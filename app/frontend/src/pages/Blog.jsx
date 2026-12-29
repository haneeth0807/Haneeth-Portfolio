import { createPortal } from "react-dom";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, X, Clock, Calendar } from "lucide-react";
import { Page } from "@/components/Page";
import { PageTitle, Reveal, EASE } from "@/components/motion";
import { GlowCard, Eyebrow } from "@/components/ui-kit";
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
              <div className="mt-3 flex items-center gap-4 text-dim text-sm font-mono">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{post.date}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{post.readTime} read</span>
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

        {/* ── Expandable post list ── */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              style={{ overflow: "hidden" }}
            >
              <div className="border-t border-line/30 divide-y divide-line/20">
                {posts.map((post) => (
                  <motion.button
                    key={post.slug}
                    type="button"
                    onClick={() => onOpen(post, section)}
                    whileHover={{ x: 6 }}
                    transition={{ duration: 0.2 }}
                    className="w-full text-left px-7 md:px-10 py-5 group flex items-start justify-between gap-6 hover:bg-card/30 transition-colors duration-300"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-fg font-semibold group-hover:text-accent transition-colors duration-300 leading-snug">
                        {post.title}
                      </p>
                      <p className="mt-1 text-dim text-[15px] leading-relaxed line-clamp-2">{post.excerpt}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-xs text-dim whitespace-nowrap">{post.date}</p>
                      <p className="font-mono text-xs text-dim/60 mt-0.5 whitespace-nowrap">{post.readTime} read</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
};

// ─── Page ────────────────────────────────────────────────────────────────────

export default function Blog() {
  const [activePost, setActivePost] = useState(null);
  const [activeSection, setActiveSection] = useState("");

  const openPost = (post, section) => { setActivePost(post); setActiveSection(section); };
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
        {BLOGS.map((b, i) => (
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
