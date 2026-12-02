import * as React from 'npm:react@18.3.1'
import { Img, Link, Section, Text } from 'npm:@react-email/components@0.0.22'

import regularBody from './email-assets/Montserrat-Regular.woff.asset.json' with { type: 'json' }
import regularDisplay from './email-assets/CormorantGaramond-Regular.woff.asset.json' with { type: 'json' }
import wordmark from './email-assets/bitwellforge-email-wordmark.jpg.asset.json' with { type: 'json' }
import { Font } from 'npm:@react-email/components@0.0.22'

export const SITE = 'https://www.bitwellforge.com'
export const PRIVACY_URL = `${SITE}/privacy`
export const NAVY = '#000000'
export const MUTED = '#444444'
export const BODY_FONT = "'Montserrat', 'Helvetica Neue', Arial, sans-serif"
export const DISPLAY_FONT = "'Cormorant Garamond', Georgia, 'Times New Roman', serif"
export const LIGHT_BRAND_URL = `${SITE}${wordmark.url}`
export const DARK_BRAND_URL = LIGHT_BRAND_URL
export const BrandFonts = () => <>
  <Font fontFamily="Montserrat" fallbackFontFamily="Arial" webFont={{ url: `${SITE}${regularBody.url}`, format: 'woff' }} fontWeight={400} fontStyle="normal" />
  <Font fontFamily="Cormorant Garamond" fallbackFontFamily="Georgia" webFont={{ url: `${SITE}${regularDisplay.url}`, format: 'woff' }} fontWeight={400} fontStyle="normal" />
</>
export const EMAIL_STYLE = {
  body: { backgroundColor: '#ffffff', margin: '0', fontFamily: BODY_FONT, fontWeight: 400, color: NAVY },
  container: { width: '100%', maxWidth: '600px', margin: '0 auto', padding: '0', backgroundColor: '#d9d9d9' },
  content: { padding: '26px 29px 48px', backgroundColor: '#d9d9d9', textAlign: 'left' as const },
  heading: { fontFamily: DISPLAY_FONT, fontSize: '32px', fontWeight: 400, lineHeight: '38px', margin: '0 0 26px', color: NAVY, letterSpacing: '0' },
  text: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '22px', lineHeight: '29.5px', margin: '0 0 30px', color: NAVY, overflowWrap: 'break-word' as const },
  label: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '15px', lineHeight: '22px', margin: '0 0 8px', color: MUTED, letterSpacing: '0' },
  button: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '18px', lineHeight: '26px', color: NAVY, textDecoration: 'underline', backgroundColor: 'transparent', padding: '0', margin: '0 0 30px', border: '0', borderRadius: '0' },
  foot: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '14px', lineHeight: '22px', margin: '30px 0 0', color: MUTED },
}
export const BrandHeader = ({ mode: _mode }: { mode?: 'auto' | 'light' | 'dark' }) => (
  <Section style={{ backgroundColor: '#ffffff', padding: '0', margin: '0', lineHeight: '0', fontSize: '0' }}>
    <Img src={LIGHT_BRAND_URL} width="600" height="73" alt="BitwellForge" style={{ display: 'block', width: '100%', maxWidth: '600px', height: 'auto', border: '0' }} />
  </Section>
)

export type FooterKind = 'recruitment' | 'internal' | 'account' | 'contact' | 'contact-internal'

const COPY: Record<FooterKind, string> = {
  recruitment: 'You are receiving this email because you submitted an application to BitwellForge. This message confirms receipt of your application and relates to the recruitment process. For information about how we handle personal data, please read our Privacy Policy.',
  internal: 'This is an internal recruitment notice generated when a candidate submits an application through the BitwellForge Careers page. Candidate data is handled under our Privacy Policy.',
  account: 'You are receiving this email because an action was requested on your BitwellForge account. It is a service message related to account access. For information about how we handle personal data, please read our Privacy Policy.',
  contact: 'You are receiving this email because you sent an enquiry through the BitwellForge Contact page. This message confirms receipt of your enquiry. For information about how we handle personal data, please read our Privacy Policy.',
  'contact-internal': 'This is an internal notice generated when a visitor submits an enquiry through the BitwellForge Contact page. Enquiry data is handled under our Privacy Policy.',
}

const CONTACT: Record<FooterKind, string> = {
  recruitment: 'careers@bitwellforge.com',
  internal: 'careers@bitwellforge.com',
  account: 'support@bitwellforge.com',
  contact: 'business@bitwellforge.com',
  'contact-internal': 'business@bitwellforge.com',
}

/** Standardized privacy and contact footer. Email preference links are appended automatically by the email service where applicable. */
export const BrandFooter = ({ kind }: { kind: FooterKind }) => (
  <Section style={{ paddingTop: '36px' }}>
    <Text style={{ fontFamily: BODY_FONT, fontWeight: 400, fontSize: '11px', lineHeight: '18px', color: MUTED, margin: '0 0 12px' }}>{COPY[kind]}</Text>
    <Text style={{ fontFamily: BODY_FONT, fontWeight: 400, fontSize: '11px', lineHeight: '18px', margin: '0 0 18px' }}>
      <Link href={PRIVACY_URL} style={{ color: NAVY, textDecoration: 'underline' }}>Privacy Policy</Link>
      <span style={{ color: '#B8BECB' }}>{'   /   '}</span>
      <Link href={`mailto:${CONTACT[kind]}`} style={{ color: NAVY, textDecoration: 'underline' }}>Contact Us</Link>
    </Text>
  </Section>
)
