import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { CheckCircle } from '@phosphor-icons/react';
import PricingToggle from './PricingToggle';
import { openBookingDrawer } from './BookingDrawer';

type BillingMode = 'monthly' | 'onetime';

interface Plan {
  tier: string;
  summary: string;
  features: string[];
  highlight?: boolean;
}

const monthlyPlans: Plan[] = [
  {
    tier: 'Starter Plan',
    summary: 'Low-upfront, fully managed website built to get your business online fast and looking sharp.',
    features: [
      'Custom responsive website (up to 3 pages)',
      'Hosting, SSL & security monitoring, managed for you',
      'Daily backups + monthly performance report',
      'Search Foundations (SEO, AEO & GEO basics)',
      'QR code digital business card bonus',
    ],
  },
  {
    tier: 'Pro Plan',
    summary: 'Everything in Starter, plus self-editing and Google Business Profile management.',
    features: [
      'Everything in Starter, up to 5 pages',
      'Self-Edit Portal — edit your own text, photos & hours',
      'Google Business Profile management (posts, photos, Q&A)',
      'Monthly performance report',
    ],
    highlight: true,
  },
];

const onetimePlans: Plan[] = [
  {
    tier: 'Launchpad Build',
    summary: 'A fast, mobile-first 1-page custom website built to capture leads immediately.',
    features: [
      '1-page custom website, mobile-first',
      'Contact or booking form',
      'Search Foundations (SEO, AEO & GEO basics)',
      'Speed optimization',
      'Analytics & Search Console setup',
      '1 revision round + 14 days of post-launch fixes',
    ],
  },
  {
    tier: 'Core Suite Build',
    summary: 'A full multi-page website with custom design and complete technical SEO.',
    features: [
      'Up to 5 pages, custom design',
      '1 lead magnet (free guide, quote request, or estimate)',
      'Up to 2 interactive elements (cost calculator, before/after slider, or quiz)',
      'Search Foundations + full technical SEO',
      'Speed optimization & analytics',
      '2 revision rounds, 30 days of post-launch fixes, training video',
    ],
    highlight: true,
  },
  {
    tier: 'Site Refresh & Performance Overhaul',
    summary: 'For existing slow sites — a redesign and repair engineered for speed.',
    features: ['UI/UX redesign', 'Speed optimization', 'Technical SEO repair', 'Search Foundations added'],
  },
];

function PlanCard({ plan, className = '' }: { plan: Plan; className?: string }) {
  return (
    <article
      className={`flex h-full flex-col rounded-[1.5rem] p-6 ${
        plan.highlight
          ? 'bg-[#008C9E]/15 ring-1 ring-[#008C9E]/30 dark:bg-[#4CAF50]/15 dark:ring-[#4CAF50]/30'
          : 'bg-white/65 dark:bg-[#122435]/75'
      } ${className}`}
    >
      <div className="mb-4">
        <h3 className="text-xl font-black tracking-tight text-[#0f172a] dark:text-[#F7F7F7]">{plan.tier}</h3>
        {/* No prices on the public site: every plan is quoted after a free audit. */}
        <p className="mt-2 text-sm font-semibold text-[#4b5563] dark:text-[#d5dde4]">Book a free audit for a quote</p>
      </div>
      <p className="mb-6 text-sm leading-7 text-[#334155] dark:text-[#cbd5e1]">{plan.summary}</p>
      <p className="text-sm font-medium text-[#334155] dark:text-[#cbd5e1]">What&apos;s included</p>
      <ul className="mt-3 flex-1 space-y-2 text-sm leading-6 text-[#334155] dark:text-[#cbd5e1]">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <CheckCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-[#008C9E] dark:text-[#4CAF50]" />
            {feature}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() =>
          openBookingDrawer({
            context: `${plan.tier} — free audit`,
            summaryLines: plan.features,
          })
        }
        className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[#008C9E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#006a73] dark:bg-[#4CAF50] dark:hover:bg-[#379d55]"
        data-cta={`pricing-${plan.tier.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
      >
        Book a free audit
      </button>
    </article>
  );
}

function MobilePlanCarousel({ plans }: { plans: Plan[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    trackRef.current?.scrollTo({ left: 0 });
  }, [plans]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const cardWidth = track.scrollWidth / plans.length;
    const index = Math.round(track.scrollLeft / cardWidth);
    setActiveIndex(Math.min(plans.length - 1, Math.max(0, index)));
  };

  const scrollToIndex = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cardWidth = track.scrollWidth / plans.length;
    track.scrollTo({ left: cardWidth * index, behavior: 'smooth' });
  };

  return (
    <div className="md:hidden">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {plans.map((plan) => (
          <div key={plan.tier} className="w-[85%] shrink-0 snap-center">
            <PlanCard plan={plan} className="h-full" />
          </div>
        ))}
      </div>
      {plans.length > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {plans.map((plan, index) => (
            <button
              key={plan.tier}
              type="button"
              aria-label={`Show ${plan.tier}`}
              onClick={() => scrollToIndex(index)}
              className={`h-2 rounded-full transition-all ${
                index === activeIndex
                  ? 'w-6 bg-[#008C9E] dark:bg-[#4CAF50]'
                  : 'w-2 bg-[#121212]/15 dark:bg-white/20'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PricingPlans() {
  const [mode, setMode] = useState<BillingMode>('monthly');
  const plans = mode === 'monthly' ? monthlyPlans : onetimePlans;

  return (
    <MotionConfig reducedMotion="user">
      <div>
        <div className="flex justify-center">
          <PricingToggle
            value={mode}
            onChange={(value) => setMode(value as BillingMode)}
            options={[
              { label: 'Monthly Subscription', value: 'monthly' },
              { label: 'One-Time Build', value: 'onetime' },
            ]}
          />
        </div>

        {/* Tablet and up: full grid, all plans visible at once */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={`mt-8 hidden gap-6 md:grid ${mode === 'monthly' ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}
          >
            {plans.map((plan) => (
              <PlanCard key={plan.tier} plan={plan} />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Mobile: swipeable one-card-at-a-time carousel */}
        <div className="mt-8">
          <MobilePlanCarousel plans={plans} />
        </div>
      </div>
    </MotionConfig>
  );
}
