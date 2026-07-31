import { z } from 'zod';

/**
 * Centralized zod validation schemas for API inputs.
 *
 * These enforce types AND reasonable bounds, preventing:
 *  - garbage coerced into the DB (e.g. parseInt("NaN"))
 *  - oversized strings (DoS / DB bloat)
 *  - wrong enum values
 */

const MENU_CATEGORIES = ['burkinabe', 'africaine', 'menu-du-jour'] as const;

const boundedString = (max: number) => z.string().trim().min(1).max(max);
const optionalBoundedString = (max: number) =>
  z
    .union([z.string().trim().max(max), z.null(), z.undefined()])
    .optional()
    .transform((v) => (v && String(v).trim()) || null);

/** Price in whole currency units (XOF). 0 allowed (e.g. "prix sur demande"). */
const priceField = z
  .union([z.number().int().min(0).max(1_000_000), z.string().regex(/^-?\d+$/).transform(Number)])
  .refine((n) => Number.isInteger(n) && n >= 0 && n <= 1_000_000, {
    message: 'Prix invalide',
  });

/** URL-ish string for image src. Allows relative paths and http(s)/data. */
const urlishField = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (s) =>
      s === '' ||
      s.startsWith('/') ||
      /^https?:\/\//i.test(s) ||
      /^data:image\//i.test(s),
    { message: 'URL invalide' }
  );

export const createMenuItemSchema = z.object({
  name: boundedString(200),
  description: optionalBoundedString(2000),
  price: priceField,
  category: z.enum(MENU_CATEGORIES),
  isAvailable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  imageUrl: optionalBoundedString(2048),
  order: z.number().int().min(0).max(100000).optional().default(0),
});

export const updateMenuItemSchema = z.object({
  name: boundedString(200).optional(),
  description: optionalBoundedString(2000),
  price: priceField.optional(),
  category: z.enum(MENU_CATEGORIES).optional(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  imageUrl: optionalBoundedString(2048),
  order: z.number().int().min(0).max(100000).optional(),
});

export const createGalleryImageSchema = z.object({
  src: urlishField,
  alt: boundedString(300),
  order: z.number().int().min(0).max(100000).optional().default(0),
});

export const updateGalleryImageSchema = z.object({
  src: urlishField.optional(),
  alt: boundedString(300).optional(),
  order: z.number().int().min(0).max(100000).optional(),
  isActive: z.boolean().optional(),
});

export const siteContentItemSchema = z.object({
  key: boundedString(100),
  value: z.string().trim().max(10000),
});

export const updateSiteContentSchema = z.object({
  items: z.array(siteContentItemSchema).max(200),
});

const DAYS = [
  'Lundi',
  'Mardi',
  'Mercredi',
  'Jeudi',
  'Vendredi',
  'Samedi',
  'Dimanche',
] as const;

const timeField = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'Format d\'heure invalide (HH:MM)' });

export const openingHourSchema = z.object({
  id: boundedString(50),
  day: z.enum(DAYS),
  openTime: timeField,
  closeTime: timeField,
  isClosed: z.boolean(),
  order: z.number().int().min(0).max(100),
});

export const updateOpeningHoursSchema = z.object({
  hours: z.array(openingHourSchema).max(20),
});

/** Contact form (public endpoint). */
export const contactSchema = z.object({
  nom: boundedString(150),
  email: z.string().trim().max(254).email({ message: 'Email invalide' }),
  telephone: z
    .union([z.string().trim().max(30), z.null(), z.undefined()])
    .optional()
    .transform((v) => (v && v.length ? v : null)),
  message: z.string().trim().min(5, { message: 'Message trop court' }).max(5000),
  // Honeypot field: must be empty for a legitimate submission.
  website: z
    .union([z.string(), z.null(), z.undefined()])
    .optional()
    .transform((v) => (v ? String(v) : '')),
});

export const loginSchema = z.object({
  password: z.string().min(1).max(1000),
});
