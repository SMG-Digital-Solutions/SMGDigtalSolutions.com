import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle } from '@phosphor-icons/react';
import FormErrorMessage from './FormErrorMessage';
import { submitLead } from '../lib/leadsApi';
import { EMAIL } from '../lib/site';

const GENERIC_ERROR_MESSAGE =
  `We couldn't send your answers. Please try again, or email us directly at ${EMAIL}.`;

// Answer lists for the tap questions. The first two mirror what the site
// actually offers (websites, Google profile fixes, business email, care
// plans) and who it serves (see public/llms.txt). Edit freely: the values
// are sent to the admin Leads inbox as plain text, nothing else depends
// on them.
const NEED_OPTIONS = [
  'A new website',
  'A redesign of my current website',
  'Getting found on Google',
  'Business email setup',
  'Ongoing website care',
  'Something else',
];
const BUSINESS_OPTIONS = [
  'Home services & contractors',
  'Beauty & wellness',
  'Restaurant or bar',
  'Tours, charters & attractions',
  'Real estate & vacation rentals',
  'Local shop or retail',
  'Something else',
];
const TIMING_OPTIONS = ['ASAP', 'Within 2 weeks', 'Within a month', '1–3 months', '3+ months', 'Just exploring'];

const TOTAL_STEPS = 5;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Answers {
  need: string;
  business: string;
  timing: string;
  name: string;
  email: string;
  phone: string;
}

const EMPTY_ANSWERS: Answers = { need: '', business: '', timing: '', name: '', email: '', phone: '' };

// Palm Green with Midnight Navy text (SMG brand rule for buttons).
const PRIMARY_BUTTON =
  'inline-flex min-h-14 w-full items-center justify-center rounded-full bg-[#56AA51] px-6 text-base font-semibold text-[#03253B] transition hover:bg-[#4E9C49] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#03253B] disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:outline-[#56AA51]';
const INPUT =
  'mt-2 block min-h-14 w-full rounded-2xl border border-black/15 bg-white px-4 text-base text-[#121212] outline-none transition focus:border-[#0C7684] focus:ring-2 focus:ring-[#0C7684]/25 disabled:opacity-50 aria-[invalid=true]:border-red-600 dark:border-white/15 dark:bg-[#122238] dark:text-[#F7F7F7] dark:focus:border-[#56AA51] dark:focus:ring-[#56AA51]/25 dark:aria-[invalid=true]:border-red-400';
const LABEL = 'block text-sm font-semibold text-[#121212] dark:text-[#F7F7F7]';
const FIELD_ERROR = 'mt-2 text-sm text-red-700 dark:text-red-300';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The homepage "Contact us" form, one question at a time:
 *   1. What do you need help with?   (tap, advances on its own)
 *   2. What kind of business is it?  (tap)
 *   3. When would you like to start? (tap)
 *   4. What's your name?             (text + Next; Enter also advances)
 *   5. Where should we send next steps? (email required, phone optional)
 *
 * Back (from question 2 on) keeps every answer, and a tap question shows
 * the earlier choice as pressed. Focus moves to each new question's heading
 * so keyboard and screen reader users land on it. Submits to the same
 * admin /api/leads endpoint as before (source CONTACT_FORM), which
 * rate-limits by IP; the hidden "company" field is a honeypot the endpoint
 * checks — real visitors never see it, bots that fill every field do.
 */
export default function ContactForm() {
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [honeypot, setHoneypot] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  // Only move focus after the visitor has interacted, never on page load
  // (that would yank the page down to the form).
  const hasInteracted = useRef(false);
  const ids = useId();

  useEffect(() => {
    if (!hasInteracted.current) return;
    (isDone ? successRef : headingRef).current?.focus();
  }, [step, isDone]);

  function goTo(nextStep: number) {
    hasInteracted.current = true;
    setFieldError(null);
    setSubmitError(null);
    setStep(nextStep);
  }

  function choose(field: 'need' | 'business' | 'timing', value: string) {
    setAnswers((current) => ({ ...current, [field]: value }));
    goTo(step + 1);
  }

  function handleNameNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!answers.name.trim()) {
      setFieldError('Please enter your name.');
      return;
    }
    goTo(5);
  }

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!EMAIL_PATTERN.test(answers.email.trim())) {
      setFieldError('Please enter a valid email address.');
      return;
    }
    setFieldError(null);
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await submitLead({
        name: answers.name.trim(),
        email: answers.email.trim(),
        phone: answers.phone.trim() || undefined,
        message: `Needs help with: ${answers.need}`,
        // Business type and timing don't have their own Lead fields, so
        // they travel in context, the same way BookingDrawer sends a plan.
        context: [`Business type: ${answers.business}`, `Timing: ${answers.timing}`].join('\n'),
        source: 'CONTACT_FORM',
        company: honeypot,
      });
      hasInteracted.current = true;
      setIsDone(true);
    } catch (error) {
      console.error('Contact form submission error:', error);
      setSubmitError(GENERIC_ERROR_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  }

  function backToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  const cardClasses =
    'rounded-[1.5rem] border border-black/10 bg-[#F7F7F7]/90 p-5 dark:border-white/10 dark:bg-[#0F1B2C]/80 sm:p-6';

  if (isDone) {
    const firstName = answers.name.trim().split(/\s+/)[0];
    return (
      <div className={`${cardClasses} text-center`} role="status">
        <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#56AA51]/20">
          <CheckCircle size={32} weight="bold" className="text-[#448A40] dark:text-[#56AA51]" aria-hidden="true" />
        </div>
        <h3
          ref={successRef}
          tabIndex={-1}
          className="text-2xl font-black text-[#121212] outline-none dark:text-[#F7F7F7]"
        >
          Thanks, {firstName}!
        </h3>
        <p className="mt-3 text-base leading-7 text-[#4b5563] dark:text-[#d5dde4]">
          We&apos;ve got your answers and will reply within 1 business day with next steps.
        </p>
        <button type="button" onClick={backToTop} className={`${PRIMARY_BUTTON} mt-6`}>
          Back to top
        </button>
      </div>
    );
  }

  const questions: Record<number, string> = {
    1: 'What do you need help with?',
    2: 'What kind of business is it?',
    3: 'When would you like to start?',
    4: "What's your name?",
    5: 'Where should we send next steps?',
  };
  const headingId = `${ids}-question`;
  const errorId = `${ids}-error`;

  function tapOptions(field: 'need' | 'business' | 'timing', options: string[]) {
    return (
      <div role="group" aria-labelledby={headingId} className="mt-5 flex flex-col gap-3">
        {options.map((option) => {
          const isSelected = answers[field] === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isSelected}
              onClick={() => choose(field, option)}
              className={`min-h-14 w-full rounded-2xl border px-5 py-3 text-left text-base font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C7684] dark:focus-visible:outline-[#56AA51] ${
                isSelected
                  ? 'border-[#56AA51] bg-[#56AA51] text-[#03253B]'
                  : 'border-black/15 bg-white text-[#121212] hover:border-[#56AA51] hover:bg-[#56AA51]/10 dark:border-white/15 dark:bg-[#122238] dark:text-[#F7F7F7] dark:hover:bg-[#56AA51]/15'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cardClasses}>
      <div aria-hidden="true">
        <p className="text-sm font-semibold text-[#4b5563] dark:text-[#d5dde4]">
          Question {step} of {TOTAL_STEPS}
        </p>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-[#56AA51] motion-safe:transition-[width] motion-safe:duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      {step > 1 && (
        <button
          type="button"
          onClick={() => goTo(step - 1)}
          disabled={isSubmitting}
          className="-ml-2 mt-3 inline-flex min-h-12 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[#0C7684] transition hover:bg-[#0C7684]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0C7684] disabled:opacity-50 dark:text-[#56AA51] dark:hover:bg-[#56AA51]/10 dark:focus-visible:outline-[#56AA51]"
        >
          <ArrowLeft size={18} weight="bold" aria-hidden="true" />
          Back
        </button>
      )}

      <h3
        ref={headingRef}
        id={headingId}
        tabIndex={-1}
        className={`${step > 1 ? 'mt-2' : 'mt-5'} text-xl font-black tracking-tight text-[#121212] outline-none dark:text-[#F7F7F7]`}
      >
        <span className="sr-only">
          Question {step} of {TOTAL_STEPS}:{' '}
        </span>
        {questions[step]}
      </h3>

      {step === 1 && tapOptions('need', NEED_OPTIONS)}
      {step === 2 && tapOptions('business', BUSINESS_OPTIONS)}
      {step === 3 && tapOptions('timing', TIMING_OPTIONS)}

      {step === 4 && (
        <form onSubmit={handleNameNext} noValidate className="mt-5">
          <label className={LABEL}>
            Your name
            <input
              type="text"
              name="name"
              autoComplete="name"
              value={answers.name}
              onChange={(event) => setAnswers((current) => ({ ...current, name: event.target.value }))}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={fieldError ? errorId : undefined}
              enterKeyHint="next"
              className={INPUT}
            />
          </label>
          {fieldError && (
            <p id={errorId} className={FIELD_ERROR}>
              {fieldError}
            </p>
          )}
          <button type="submit" className={`${PRIMARY_BUTTON} mt-5`}>
            Next
          </button>
        </form>
      )}

      {step === 5 && (
        <form onSubmit={handleSend} noValidate className="mt-5 flex flex-col gap-4">
          <div>
            <label className={LABEL}>
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                value={answers.email}
                onChange={(event) => setAnswers((current) => ({ ...current, email: event.target.value }))}
                disabled={isSubmitting}
                aria-required="true"
                aria-invalid={fieldError ? true : undefined}
                aria-describedby={fieldError ? errorId : undefined}
                className={INPUT}
              />
            </label>
            {fieldError && (
              <p id={errorId} className={FIELD_ERROR}>
                {fieldError}
              </p>
            )}
          </div>
          <label className={LABEL}>
            Phone or WhatsApp <span className="font-normal text-[#4b5563] dark:text-[#d5dde4]">(optional)</span>
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              inputMode="tel"
              value={answers.phone}
              onChange={(event) => setAnswers((current) => ({ ...current, phone: event.target.value }))}
              disabled={isSubmitting}
              className={INPUT}
            />
          </label>

          {/* Honeypot: hidden from people and screen readers, skipped by Tab.
              Deliberately NOT named "company": Chrome autofill fills fields
              it recognizes as an organization name, which would make a real
              visitor look like a bot. Sent to the API as `company`. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Leave this field empty
              <input
                type="text"
                name="smg_hp_check"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
              />
            </label>
          </div>

          {submitError && <FormErrorMessage message={submitError} />}

          <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON}>
            {isSubmitting ? 'Sending...' : 'Send'}
          </button>
          <p className="text-center text-xs leading-5 text-[#4b5563] dark:text-[#d5dde4]">
            We reply within 1 business day, Mon–Fri, 9am–5pm Eastern. Your details are never shared.
          </p>
        </form>
      )}
    </div>
  );
}
