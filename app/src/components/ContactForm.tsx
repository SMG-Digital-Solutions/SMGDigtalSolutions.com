import { useState, type FormEvent } from 'react';
import { CheckCircle } from '@phosphor-icons/react';
import FormField from './FormField';
import FormErrorMessage from './FormErrorMessage';
import { submitLead } from '../lib/leadsApi';

const GENERIC_ERROR_MESSAGE =
  "We couldn't send your message. Please try again, or email us directly at hello@smgdigitalsolutions.com.";

interface ContactFormData {
  name: string;
  business: string;
  email: string;
  phone: string;
  message: string;
  timing: string;
}

const EMPTY_FORM: ContactFormData = { name: '', business: '', email: '', phone: '', message: '', timing: 'Within a month' };

/**
 * Primary "Contact us" form. Submits to the companion admin app's
 * /api/leads endpoint (see src/lib/leadsApi.ts) so every submission lands
 * in the admin Leads inbox, and shows a success modal on completion, or a
 * visible, screen-reader-announced error if the request fails so a failed
 * submit is never silent.
 */
export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ContactFormData>(EMPTY_FORM);

  const updateField = (field: keyof ContactFormData) => (value: string) =>
    setFormData((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitLead({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        message: formData.message,
        // Business name and timing don't have their own Lead fields —
        // packed into context the same way a selected pricing plan is
        // (see BookingDrawer.tsx), rather than a schema/migration change
        // that needs a database connection to apply.
        context: [formData.business ? `Business: ${formData.business}` : null, `Timing: ${formData.timing}`]
          .filter(Boolean)
          .join('\n'),
        source: 'CONTACT_FORM',
      });

      setShowSuccess(true);
      setFormData(EMPTY_FORM);
    } catch (error) {
      console.error('Contact form submission error:', error);
      setSubmitError(GENERIC_ERROR_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => setShowSuccess(false);

  const handleBackToWebsite = () => {
    setShowSuccess(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="min-h-96 space-y-4 rounded-[1.5rem] border border-black/10 bg-[#F7F7F7]/90 p-6 dark:border-white/10 dark:bg-[#0F1B2C]/80 lg:min-h-[28rem]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Name"
            name="name"
            value={formData.name}
            onChange={updateField('name')}
            required
            disabled={isSubmitting}
          />
          <FormField
            label="Business"
            name="business"
            value={formData.business}
            onChange={updateField('business')}
            disabled={isSubmitting}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={updateField('email')}
            required
            disabled={isSubmitting}
          />
          <FormField
            label="Phone / WhatsApp"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={updateField('phone')}
            disabled={isSubmitting}
          />
        </div>
        <FormField
          label="What do you need?"
          name="message"
          value={formData.message}
          onChange={updateField('message')}
          required
          disabled={isSubmitting}
          multiline
          rows={4}
        />
        <label className="block text-sm font-semibold text-[#121212] dark:text-[#F7F7F7]">
          Rough timing
          <select
            name="timing"
            value={formData.timing}
            onChange={(event) => updateField('timing')(event.target.value)}
            disabled={isSubmitting}
            className="mt-2 w-full rounded-3xl border border-black/10 bg-white px-4 py-3 text-sm font-normal text-[#121212] outline-none transition focus:border-[#0C7684] focus:ring-2 focus:ring-[#0C7684]/20 disabled:opacity-50 dark:border-white/10 dark:bg-[#122238] dark:text-[#F7F7F7]"
          >
            <option>Within a month</option>
            <option>Just exploring</option>
          </select>
        </label>

        {submitError && <FormErrorMessage message={submitError} />}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full justify-center rounded-full bg-[#0C7684] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0A6470] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#56AA51] dark:text-[#03253B] dark:hover:bg-[#4E9C49]"
        >
          {isSubmitting ? 'Sending...' : 'Send message'}
        </button>
        <p className="text-center text-xs text-[#4b5563] dark:text-[#d5dde4]">
          We reply within 1 business day — your details are never shared.
          <br />
          Mon–Fri, 9am–5pm Eastern
        </p>
      </form>

      {showSuccess && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-success-heading"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-[2rem] border border-black/10 bg-white p-8 shadow-lg dark:border-white/10 dark:bg-[#1A2B3C]">
            <div className="text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#56AA51]/20">
                <CheckCircle size={32} weight="bold" className="text-[#448A40] dark:text-[#56AA51]" aria-hidden="true" />
              </div>
              <h3 id="contact-success-heading" className="text-2xl font-black text-[#121212] dark:text-[#F7F7F7]">
                Message Sent!
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#4b5563] dark:text-[#d5dde4]">
                Thank you for reaching out. We&apos;ve received your message and will get back to you soon with a
                custom quote.
              </p>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={handleCloseModal}
                className="flex-1 rounded-full border border-[#121212]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-[#121212]/5 dark:border-white/20 dark:bg-[#0F1B2C] dark:text-white dark:hover:bg-white/10"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleBackToWebsite}
                className="flex-1 rounded-full bg-[#0C7684] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A6470] dark:bg-[#56AA51] dark:text-[#03253B] dark:hover:bg-[#4E9C49]"
              >
                Back to Website
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
