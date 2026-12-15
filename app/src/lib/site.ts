/**
 * The one place the business phone number is set. Every phone number on the
 * site (text, tel: links, structured data, llms.txt) comes from this value.
 *
 * TEMPORARY: +13213708255 is a stand-in while the business line has problems.
 * When that line works again, change this one value to '+14073701023'.
 */
export const PHONE_E164 = '+13213708255';

/** "(321) 370-8255" */
export const PHONE_DISPLAY = PHONE_E164.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');

/** "tel:+13213708255" */
export const PHONE_HREF = `tel:${PHONE_E164}`;

/** The public business email. */
export const EMAIL = 'hello@smgdigitalsolutions.com';
