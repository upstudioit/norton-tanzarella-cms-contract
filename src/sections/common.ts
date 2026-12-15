import { z } from 'zod'

/** Empty string / null from forms → omitted; otherwise must be a UUID. */
export const optionalMediaIdSchema = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.string().uuid().optional(),
)

/**
 * Allowed link targets for CMS hrefs: a site path with a single leading `/`
 * (not `//` or `/\`, which browsers treat as another host), `#…`, `?…`,
 * `http(s)://`, `mailto:` or `tel:`. Control characters are refused because browsers
 * strip tabs and newlines inside URLs (`/\t/evil` → `//evil`); inner spaces are fine
 * (encoded as %20), a leading space already fails the prefix.
 */
const SAFE_HREF_PREFIX = /^(?:\/(?![/\\])|#|\?|https?:\/\/|mailto:|tel:)/i
// eslint-disable-next-line no-control-regex
const HREF_FORBIDDEN_CHARS = /[\u0000-\u001f\u007f]/

export function isSafeHref(value: string): boolean {
  return SAFE_HREF_PREFIX.test(value) && !HREF_FORBIDDEN_CHARS.test(value)
}

export const SAFE_HREF_MESSAGE =
  'Link non valido: usa un percorso del sito (/…), #…, ?…, https://…, mailto: o tel:'

/** Absolute URL limited to http(s): `.url()` alone also accepts `javascript:` and `data:`. */
export function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'https:' || protocol === 'http:'
  } catch {
    return false
  }
}

export const HTTP_URL_MESSAGE = 'URL non valido: deve iniziare con https:// o http://'

export const ctaLinkSchema = z
  .object({
    label: z.string().max(40).describe('Etichetta'),
    to: z.string().max(200).refine(isSafeHref, SAFE_HREF_MESSAGE).describe('Destinazione'),
  })
  .describe('Link CTA')

/**
 * Optional CTA from backoffice forms: empty object / blank label+to → omitted.
 * Prevents `cta: {}` (JSON drops undefined keys) from failing Required.
 */
export const optionalCtaLinkSchema = z.preprocess((val) => {
  if (val == null || val === '') return undefined
  if (typeof val !== 'object' || Array.isArray(val)) return val
  const o = val as { label?: unknown; to?: unknown }
  const label = typeof o.label === 'string' ? o.label.trim() : ''
  const to = typeof o.to === 'string' ? o.to.trim() : ''
  if (!label && !to) return undefined
  return { label, to }
}, ctaLinkSchema.optional())

/** Empty string / null from forms → omitted; otherwise Iconify `mdi:` / `tabler:` key. */
export const optionalIconKeySchema = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z
    .string()
    .regex(/^(mdi|tabler):[a-z0-9-]+$/)
    .optional(),
)

export const featureItemSchema = z
  .object({
    title: z.string().max(80).describe('Titolo'),
    description: z.string().max(300).describe('Descrizione'),
    iconKey: optionalIconKeySchema.describe('Icona'),
  })
  .describe('Elemento')
