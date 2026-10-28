import { MotionConfig, motion, type Variants } from 'framer-motion';
import { openBookingDrawer } from './BookingDrawer';

interface Offer {
  name: string;
  price: string;
  description: string;
  bestFor: string;
  recommended?: boolean;
}

// Entry offers sized to pull in owners who aren't ready for a full build
// yet — every fee here is credited toward a Launchpad/Core Suite build or
// a Site Refresh if booked within 30 days (see the note below the grid).
// The free automated audit tool above stays the free lead magnet; these
// are the paid, human-reviewed step up from it, all under one named
// product (SMG Website Audit) rather than three unrelated-sounding items.
const OFFERS: Offer[] = [
  {
    name: 'SMG Website Audit — Report',
    price: '$99',
    description: 'A scored PDF with a ranked fix list — work through it yourself, at your own pace.',
    bestFor: 'DIY owners',
  },
  {
    name: 'SMG Website Audit — Video',
    price: '$149',
    description: 'A recorded walkthrough of your site plus a ranked fix list — no meeting to schedule.',
    bestFor: 'Busy owners — the most popular option',
    recommended: true,
  },
  {
    name: 'SMG Website Audit — Live Call',
    price: '$249',
    description: 'A 30-minute live walkthrough, Q&A, and a fix list you leave the call with.',
    bestFor: 'Owners who want to talk it through',
  },
  {
    name: 'Website Rescue Session',
    price: '$150',
    description: 'A 45-minute live call fixing your top 3 issues in real time.',
    bestFor: 'Sites that load slowly or just aren’t generating calls',
  },
  {
    name: 'Google Profile Quick Fix',
    price: '$149',
    description: 'Your Google Business Profile set up or corrected — hours, photos, categories, services.',
    bestFor: 'Businesses not showing up on Google Maps',
  },
  {
    name: 'Business Email Setup',
    price: '$75',
    description: 'A professional email on your own domain, set up and tested.',
    bestFor: 'Owners still using a Gmail or Yahoo address for business',
  },
];

const gridVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

function OfferCard({ offer }: { offer: Offer }) {
  return (
    <motion.article
      variants={cardVariants}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={`flex h-full flex-col rounded-[1.5rem] p-6 ${
        offer.recommended
          ? 'bg-[#008C9E]/15 ring-1 ring-[#008C9E]/30 dark:bg-[#4CAF50]/15 dark:ring-[#4CAF50]/30'
          : 'bg-white/65 dark:bg-[#122435]/75'
      }`}
    >
      {offer.recommended && (
        <span className="mb-3 inline-flex w-fit items-center rounded-full bg-[#008C9E] px-3 py-1 text-xs font-semibold text-white dark:bg-[#4CAF50]">
          Most popular
        </span>
      )}
      <h3 className="text-lg font-black tracking-tight text-[#0f172a] dark:text-[#F7F7F7]">{offer.name}</h3>
      <p className="mt-1 text-2xl font-black text-[#008C9E] dark:text-[#4CAF50]">{offer.price}</p>
      <p className="mt-3 flex-1 text-sm leading-6 text-[#334155] dark:text-[#cbd5e1]">{offer.description}</p>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#4b5563] dark:text-[#d5dde4]">
        Best for: {offer.bestFor}
      </p>
      <button
        type="button"
        onClick={() =>
          openBookingDrawer({
            context: `${offer.name} — ${offer.price}`,
            summaryLines: [offer.description],
          })
        }
        className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-[#008C9E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#006a73] dark:bg-[#4CAF50] dark:hover:bg-[#379d55]"
        data-cta={`audit-offer-${offer.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
      >
        Book this
      </button>
    </motion.article>
  );
}

export default function AuditOffers() {
  return (
    <MotionConfig reducedMotion="user">
      <div>
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={gridVariants}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {OFFERS.map((offer) => (
            <OfferCard key={offer.name} offer={offer} />
          ))}
        </motion.div>
        <p className="mx-auto mt-6 max-w-xl text-center text-xs text-[#4b5563] dark:text-[#d5dde4]">
          Every fee above is credited toward a website build or refresh booked within 30 days. Payment is due at
          booking; reschedule once with 24 hours' notice, or the fee is forfeited for a no-show.
        </p>
      </div>
    </MotionConfig>
  );
}
