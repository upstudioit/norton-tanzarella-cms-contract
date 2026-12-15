import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SITE_SETTINGS_IT,
  mergeSiteSettingsDefaults,
  optionalCtaLinkSchema,
  PAGE_KEYS,
  PAGE_REGISTRY,
  contactFormSchema,
  parseSectionContent,
  siteSettingsSchema,
  ctaLinkSchema,
  isSafeHref,
  organizationSchema,
  sellMethodContentSchema,
  youtubeGalleryContentSchema,
} from '../src/index.js'

const UNSAFE = [
  'javascript:alert(1)',
  'JaVaScRiPt:alert(1)',
  ' javascript:alert(1)',
  'java\tscript:alert(1)',
  'data:text/html,<script>alert(1)</script>',
  'vbscript:msgbox(1)',
  '//evil.example',
  '/\\evil.example',
  '/\t/evil.example',
  '/\n/evil.example',
  'evil.example',
  'contact',
  '',
]

const SAFE = [
  '/',
  '/contact',
  '/privacy-policy?x=1#top',
  '#form',
  '?tab=1',
  'https://www.google.com/maps?q=1',
  'http://example.com',
  'mailto:info@example.com',
  'tel:+390000000000',
  'tel:+39 000 000 0000',
  'mailto:info@example.com?subject=Richiesta info',
  'HTTPS://example.com',
]

describe('isSafeHref', () => {
  it.each(UNSAFE)('rejects %j', (value) => {
    expect(isSafeHref(value)).toBe(false)
  })
  it.each(SAFE)('accepts %j', (value) => {
    expect(isSafeHref(value)).toBe(true)
  })
})

describe('href fields use the safe href rule', () => {
  it('ctaLinkSchema.to', () => {
    expect(ctaLinkSchema.safeParse({ label: 'Go', to: 'javascript:alert(1)' }).success).toBe(false)
    expect(ctaLinkSchema.safeParse({ label: 'Go', to: '//evil.example' }).success).toBe(false)
    expect(ctaLinkSchema.safeParse({ label: 'Go', to: '/contact' }).success).toBe(true)
  })

  it('contactFormSchema.privacyPolicyUrl', () => {
    const url = contactFormSchema._def.schema.shape.privacyPolicyUrl
    expect(url.safeParse('javascript:alert(1)').success).toBe(false)
    expect(url.safeParse('//evil.example').success).toBe(false)
    expect(url.safeParse('/privacy-policy').success).toBe(true)
    expect(url.safeParse(undefined).success).toBe(true)
  })
})

describe('paths used by the consumers', () => {
  it('optionalCtaLinkSchema (hero, splits): trims, drops empty, rejects unsafe', () => {
    expect(optionalCtaLinkSchema.safeParse({ label: 'X', to: ' javascript:alert(1)' }).success).toBe(false)
    expect(optionalCtaLinkSchema.safeParse({ label: 'X', to: '//evil.example' }).success).toBe(false)
    expect(optionalCtaLinkSchema.parse({ label: '', to: '' })).toBeUndefined()
    expect(optionalCtaLinkSchema.safeParse({ label: 'X', to: '' }).success).toBe(false)
    expect(optionalCtaLinkSchema.parse({ label: 'X', to: ' /contact ' })).toEqual({ label: 'X', to: '/contact' })
  })

  it('mergeSiteSettingsDefaults (backend settings read) rejects an unsafe privacy link', () => {
    expect(() =>
      mergeSiteSettingsDefaults({ contactForm: { privacyPolicyUrl: '//evil.example' } }),
    ).toThrow()
    expect(() => mergeSiteSettingsDefaults({ contactForm: { privacyPolicyUrl: '' } })).not.toThrow()
    expect(
      mergeSiteSettingsDefaults({ contactForm: { privacyPolicyUrl: '/privacy-policy' } }).contactForm
        .privacyPolicyUrl,
    ).toBe('/privacy-policy')
  })
})

describe('absolute URL fields accept only http(s)', () => {
  it('organizationSchema.mapUrl', () => {
    const mapUrl = organizationSchema._def.schema.shape.mapUrl
    expect(mapUrl.safeParse('javascript:alert(1)').success).toBe(false)
    expect(mapUrl.safeParse('data:text/html,x').success).toBe(false)
    expect(mapUrl.safeParse('https://maps.google.com/?q=1').success).toBe(true)
  })

  it('youtubeGalleryContentSchema.subscribeChannelUrl', () => {
    const url = youtubeGalleryContentSchema.shape.subscribeChannelUrl
    expect(url.safeParse('javascript:alert(1)').success).toBe(false)
    expect(url.safeParse('https://www.youtube.com/@channel').success).toBe(true)
  })

  it('sellMethodContentSchema.youtubeUrl rejects a javascript: URL with a YouTube host', () => {
    const url = sellMethodContentSchema.shape.youtubeUrl
    expect(url.safeParse('javascript://youtube.com/%0aalert(1)').success).toBe(false)
    expect(url.safeParse('https://www.youtube.com/watch?v=abc').success).toBe(true)
  })
})

describe('built-in defaults still pass the stricter link rules', () => {
  it.each(PAGE_KEYS.flatMap((key) => (['it', 'en'] as const).map((locale) => [key, locale] as const)))(
    'page %s (%s)',
    (key, locale) => {
      const doc = PAGE_REGISTRY[key].defaults(locale)
      for (const section of doc.sections) {
        const result = parseSectionContent(section.type, section.content)
        expect(result.success, `${section.type}: ${result.success ? '' : result.error}`).toBe(true)
      }
    },
  )

  it('site settings', () => {
    expect(siteSettingsSchema.safeParse(DEFAULT_SITE_SETTINGS_IT).success).toBe(true)
  })
})
