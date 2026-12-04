import { motion, MotionConfig, type Variants } from 'framer-motion';
import MobileAccordionItem from './MobileAccordionItem';
import { ICON_MAP, DEFAULT_ICON } from '../lib/iconMap';
import type { AddOnCategoryContent, AddOnItemContent } from '../lib/content';

interface AddOnsSectionProps {
  categories: AddOnCategoryContent[];
}

const gridVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

function AddonCard({ item }: { item: AddOnItemContent }) {
  const Icon = ICON_MAP[item.iconKey] ?? DEFAULT_ICON;
  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className="addon-card relative isolate h-full rounded-2xl p-[1.5px]"
    >
      <span className="addon-ring" aria-hidden="true" />
      <article className="relative z-[1] flex h-full flex-col rounded-[calc(1rem-1.5px)] border border-black/10 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-[0_20px_45px_rgba(12,118,132,0.18)] dark:border-white/10 dark:bg-[#122435] dark:hover:shadow-[0_20px_45px_rgba(86,170,81,0.16)]">
        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0C7684]/10 text-[#0C7684] dark:bg-[#56AA51]/10 dark:text-[#56AA51]">
          <Icon size={22} weight="bold" />
        </div>

        <h4 className="text-lg font-black tracking-tight text-[#121212] dark:text-[#F7F7F7]">{item.name}</h4>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-[#0C7684] dark:text-[#56AA51]">{item.price}</span>
          {item.unit === 'MONTHLY' && (
            <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#4b5563] dark:bg-white/10 dark:text-[#d5dde4]">
              /mo
            </span>
          )}
          {item.unit === 'ONE_TIME' && (
            <span className="rounded-full bg-black/5 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#4b5563] dark:bg-white/10 dark:text-[#d5dde4]">
              One-Time
            </span>
          )}
        </div>

        <p className="mt-3 flex-1 text-sm leading-6 text-[#4b5563] dark:text-[#d5dde4]">{item.description}</p>
      </article>
    </motion.div>
  );
}

/**
 * Add-Ons section: renders a full always-visible grid per category on
 * tablet/desktop, and collapsed-by-default accordions on mobile so the
 * mobile layout isn't just a condensed copy of the desktop one (see
 * MobileAccordionItem). Both variants live in the DOM simultaneously and
 * Tailwind's `md:` breakpoint decides which one is visible.
 */
export default function AddOnsSection({ categories }: AddOnsSectionProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div>
        <h2 className="text-center text-2xl font-black tracking-tight text-[#121212] dark:text-[#F7F7F7]">
          Add-Ons
        </h2>
        <p className="mx-auto mt-3 max-w-4xl text-center text-sm leading-6 text-[#4b5563] dark:text-[#d5dde4]">
          Prices vary based on integration complexity and business-specific automation requirements. Custom quotes
          are provided after a brief discovery call to ensure the solution perfectly matches your operational needs.
        </p>

        {/* Tablet and up: full always-visible grid per category */}
        <div className="mt-10 hidden md:block md:space-y-12">
          {categories.map((category) => {
            const CategoryIcon = ICON_MAP[category.iconKey] ?? DEFAULT_ICON;
            return (
              <div key={category.id}>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="mb-4 flex items-center gap-2"
                >
                  <CategoryIcon size={20} weight="bold" className="text-[#0C7684] dark:text-[#56AA51]" />
                  <h3 className="text-lg font-black tracking-tight text-[#121212] dark:text-[#F7F7F7]">
                    {category.title}
                  </h3>
                </motion.div>

                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={gridVariants}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {category.items.map((item) => (
                    <AddonCard key={item.id} item={item} />
                  ))}
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Mobile: collapsed-by-default accordions, one tap reveals a category's options */}
        <div className="mt-8 space-y-3 md:hidden">
          {categories.map((category) => {
            const CategoryIcon = ICON_MAP[category.iconKey] ?? DEFAULT_ICON;
            return (
              <MobileAccordionItem
                key={category.id}
                icon={CategoryIcon}
                title={category.title}
                meta={`${category.items.length} option${category.items.length > 1 ? 's' : ''}`}
              >
                <div className="space-y-3">
                  {category.items.map((item) => {
                    const ItemIcon = ICON_MAP[item.iconKey] ?? DEFAULT_ICON;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-black/10 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5"
                      >
                        <div className="flex items-center gap-2">
                          <ItemIcon size={16} weight="bold" className="text-[#0C7684] dark:text-[#56AA51]" />
                          <span className="text-sm font-bold text-[#121212] dark:text-[#F7F7F7]">{item.name}</span>
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-1.5">
                          <span className="text-lg font-black text-[#0C7684] dark:text-[#56AA51]">{item.price}</span>
                          {item.unit !== 'QUOTE' && (
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#4b5563] dark:text-[#d5dde4]">
                              {item.unit === 'MONTHLY' ? '/mo' : 'one-time'}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-5 text-[#4b5563] dark:text-[#d5dde4]">
                          {item.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </MobileAccordionItem>
            );
          })}
        </div>
      </div>
    </MotionConfig>
  );
}
