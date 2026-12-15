import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useInView, useReducedMotion } from 'framer-motion';
import { ArrowSquareOut, CaretLeft, CaretRight, Wrench } from '@phosphor-icons/react';

interface Project {
  title: string;
  type: string;
  /** Link text by label: "Visit live site" / "View live demo" / "View concept". */
  linkText: string;
  image: string;
  /** The screenshot's real size, read at build time (null if unknown). */
  imageWidth: number | null;
  imageHeight: number | null;
  imageAlt: string;
  summary: string;
  highlights: string[];
  stack: string[];
  liveUrl: string;
}

interface ProjectsCarouselProps {
  projects: Project[];
  intervalMs?: number;
}

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 48 : -48, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -48 : 48, opacity: 0 }),
};

/**
 * The whole screenshot, never cropped, at its natural aspect ratio. A wide or
 * square one sits in a simple browser frame, a tall one in a phone frame.
 * Below lg a wide screenshot fills the card edge to edge; from lg it sits in a
 * neutral panel with side padding that keeps the arrows clear of the image.
 * width/height come from the real image to avoid layout shift.
 */
function ProjectShot({ project }: { project: Project }) {
  const ratio = project.imageWidth && project.imageHeight ? project.imageWidth / project.imageHeight : null;
  const portrait = ratio !== null && ratio < 1;
  // A square screenshot at full width would fill a whole tablet screen.
  const squarish = ratio !== null && ratio >= 1 && ratio < 1.2;
  const img = (
    <img
      src={project.image}
      alt={project.imageAlt}
      width={project.imageWidth ?? undefined}
      height={project.imageHeight ?? undefined}
      loading="lazy"
      decoding="async"
      className={`block h-auto max-w-full object-contain ${
        portrait
          ? 'max-h-[24rem] w-auto rounded-[1.1rem] lg:max-h-[30rem]'
          : `w-full lg:max-h-[30rem] lg:w-auto ${squarish ? 'sm:max-h-[30rem] sm:w-auto' : ''}`
      }`}
    />
  );

  return (
    <div
      data-shot-panel
      className={`flex items-center justify-center bg-[#E9EEF2] dark:bg-[#0b1824] lg:px-8 lg:py-6 ${portrait ? 'p-5' : ''}`}
    >
      {portrait ? (
        <div className="rounded-[1.6rem] bg-[#1C1F24] p-1.5 shadow-lg">{img}</div>
      ) : (
        <div
          className={`max-w-full overflow-hidden bg-[#1C1F24] lg:w-auto lg:rounded-xl lg:shadow-lg ${squarish ? 'w-full sm:w-auto' : 'w-full'}`}
        >
          <div className="flex h-6 items-center gap-1.5 px-3" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
          </div>
          {img}
        </div>
      )}
    </div>
  );
}

export default function ProjectsCarousel({ projects, intervalMs = 6000 }: ProjectsCarouselProps) {
  const [[index, direction], setSlide] = useState<[number, number]>([0, 0]);
  const [isPaused, setIsPaused] = useState(false);
  // Reactive: updates immediately if the visitor changes their OS motion
  // preference while the page is open, unlike a one-time matchMedia check.
  const prefersReducedMotion = useReducedMotion();
  // Slides differ in height, so only advance while the carousel is on screen:
  // otherwise it would move the page under someone reading another section.
  const regionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(regionRef, { amount: 0.3 });

  const goTo = useCallback(
    (nextIndex: number, dir: number) => {
      setSlide([(nextIndex + projects.length) % projects.length, dir]);
    },
    [projects.length]
  );

  // Auto-advance is a motion effect in its own right (WCAG 2.2.2 Pause, Stop,
  // Hide), so it stays off whenever the slide transition itself is disabled.
  useEffect(() => {
    if (isPaused || !inView || prefersReducedMotion || projects.length <= 1) return;
    const timer = setInterval(() => {
      setSlide(([current]) => [(current + 1) % projects.length, 1]);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPaused, inView, prefersReducedMotion, intervalMs, projects.length]);

  const project = projects[index];

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={regionRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Project gallery"
        className="relative"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.article
              key={project.liveUrl}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${projects.length}`}
              className="overflow-hidden rounded-[1.5rem] border border-black/10 bg-[#f9fbfc] shadow-sm dark:border-white/10 dark:bg-[#112638]"
            >
              <div className="grid gap-0 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <ProjectShot project={project} />

                <div className="flex flex-col justify-center gap-5 p-6 lg:gap-4 lg:pr-9">
                  <div className="space-y-2">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0C7684] dark:text-[#56AA51]">
                      <Wrench size={14} weight="bold" aria-hidden="true" />
                      {project.type}
                    </p>
                    <h3 className="text-2xl font-black tracking-tight text-[#121212] dark:text-[#F7F7F7]">
                      {project.title}
                    </h3>
                    <p className="text-sm leading-7 text-[#4b5563] dark:text-[#d5dde4] lg:leading-6">{project.summary}</p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0f3347]/70 dark:text-white/60">
                      Highlights
                    </p>
                    <ul className="mt-3 grid gap-2 text-sm lg:mt-2 lg:gap-1.5 text-[#334155] dark:text-[#d5dde4]">
                      {project.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-2 inline-flex h-2 w-2 shrink-0 rounded-full bg-[#0C7684] dark:bg-[#56AA51]"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tool) => (
                      <span
                        key={tool}
                        className="inline-flex items-center rounded-full border border-[#0C7684]/25 bg-[#0C7684]/10 px-3 py-1 text-xs font-semibold text-[#0f3347] dark:border-[#56AA51]/30 dark:bg-[#56AA51]/15 dark:text-[#d8f3dc]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>

                  <div>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#0C7684] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0A6470] dark:bg-[#56AA51] dark:text-[#03253B] dark:hover:bg-[#4E9C49]"
                    >
                      {project.linkText}
                      <span className="sr-only"> for {project.title} (opens in a new tab)</span>
                      <ArrowSquareOut size={17} weight="bold" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>

        {projects.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => goTo(index - 1, -1)}
              className="absolute -left-5 top-1/2 z-10 hidden lg:flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#0f3347] shadow-md backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-[#0f2233]/90 dark:text-white dark:hover:bg-[#0f2233]"
            >
              <CaretLeft size={18} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => goTo(index + 1, 1)}
              className="absolute -right-5 top-1/2 z-10 hidden lg:flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#0f3347] shadow-md backdrop-blur transition hover:bg-white dark:border-white/10 dark:bg-[#0f2233]/90 dark:text-white dark:hover:bg-[#0f2233]"
            >
              <CaretRight size={18} weight="bold" aria-hidden="true" />
            </button>

            <div className="mt-5 flex items-center justify-center gap-2">
              {/* Phones and tablets: arrows sit here so they never cover the screenshot. */}
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => goTo(index - 1, -1)}
                className="mr-2 flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white text-[#0f3347] shadow-sm transition hover:bg-[#f1f5f9] dark:border-white/10 dark:bg-[#0f2233] dark:text-white lg:hidden"
              >
                <CaretLeft size={18} weight="bold" aria-hidden="true" />
              </button>
              {/* Phones: a counter, since a row of dots big enough to tap doesn't fit. */}
              <p className="min-w-[4.5rem] text-center text-sm font-semibold text-[#334155] dark:text-[#d5dde4] sm:hidden">
                {index + 1} of {projects.length}
              </p>
              <div className="hidden items-center sm:flex">
                {projects.map((p, i) => (
                  <button
                    key={p.liveUrl}
                    type="button"
                    aria-label={`Go to project ${i + 1}: ${p.title}`}
                    aria-current={i === index}
                    onClick={() => goTo(i, i > index ? 1 : -1)}
                    className="group flex h-11 min-w-6 items-center justify-center px-1"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2 rounded-full transition-all ${
                        i === index
                          ? 'w-6 bg-[#0C7684] dark:bg-[#56AA51]'
                          : 'w-2 bg-[#0C7684]/25 group-hover:bg-[#0C7684]/40 dark:bg-[#56AA51]/25 dark:group-hover:bg-[#56AA51]/40'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => goTo(index + 1, 1)}
                className="ml-2 flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white text-[#0f3347] shadow-sm transition hover:bg-[#f1f5f9] dark:border-white/10 dark:bg-[#0f2233] dark:text-white lg:hidden"
              >
                <CaretRight size={18} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </MotionConfig>
  );
}
