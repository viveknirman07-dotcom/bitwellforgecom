import * as React from 'npm:react@18.3.1'
import { Hr, Img, Link, Section, Text } from 'npm:@react-email/components@0.0.22'

import wordmark from './email-assets/bitwellforge-email-wordmark.jpg.asset.json' with { type: 'json' }

export const SITE = 'https://www.bitwellforge.com'
export const PRIVACY_URL = `${SITE}/privacy`
export const NAVY = '#000000'
export const MUTED = '#444444'
// Use installed sans-serif fonts rather than web-font rules stripped by Gmail.
// The wordmark remains the original artwork, independent of message typography.
export const BODY_FONT = 'Arial, Helvetica, sans-serif'
export const DISPLAY_FONT = BODY_FONT
export const LIGHT_BRAND_URL = `${SITE}${wordmark.url}`
export const DARK_BRAND_URL = LIGHT_BRAND_URL
export const BrandFonts = () => <>
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</>
export const IVORY = '#fbfaf6'
export const EMAIL_STYLE = {
  body: { backgroundColor: '#ffffff', margin: '0', padding: '0', fontFamily: BODY_FONT, fontWeight: 400, color: NAVY, WebkitTextSizeAdjust: '100%' },
  container: { width: '100%', maxWidth: '600px', margin: '0 auto', padding: '0', backgroundColor: IVORY },
  content: { padding: '24px 24px 28px', backgroundColor: IVORY, textAlign: 'left' as const, fontFamily: BODY_FONT, fontSize: '16px', lineHeight: '25px', fontWeight: 400 },
  heading: { fontFamily: DISPLAY_FONT, fontSize: '20px', fontWeight: 700, lineHeight: '26px', margin: '0 0 24px', color: NAVY, letterSpacing: '0' },
  sectionHeading: { fontFamily: DISPLAY_FONT, fontSize: '20px', fontWeight: 700, lineHeight: '26px', margin: '24px 0', color: NAVY, letterSpacing: '0' },
  text: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '16px', lineHeight: '25px', margin: '0 0 24px', color: NAVY, overflowWrap: 'anywhere' as const, wordBreak: 'break-word' as const },
  label: { fontFamily: BODY_FONT, fontWeight: 700, fontSize: '16px', lineHeight: '25px', margin: '0 0 4px', color: MUTED, letterSpacing: '0' },
  button: { fontFamily: BODY_FONT, fontWeight: 700, fontSize: '16px', lineHeight: '25px', color: NAVY, textDecoration: 'underline', backgroundColor: 'transparent', padding: '0', margin: '0 0 24px', border: '0', borderRadius: '0', maxWidth: '100%', whiteSpace: 'normal' as const, overflowWrap: 'anywhere' as const, wordBreak: 'break-word' as const },
  foot: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '16px', lineHeight: '25px', margin: '0 0 24px', color: MUTED, overflowWrap: 'anywhere' as const },
  legal: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '14px', lineHeight: '22px', margin: '0 0 24px', color: MUTED, overflowWrap: 'anywhere' as const },
  link: { fontFamily: BODY_FONT, fontWeight: 700, color: NAVY, textDecoration: 'underline', overflowWrap: 'anywhere' as const },
  field: { margin: '0 0 24px' },
  action: { margin: '0' },
  code: { fontFamily: BODY_FONT, fontWeight: 700, fontSize: '16px', lineHeight: '25px', margin: '0 0 24px', color: NAVY, letterSpacing: '0' },
  divider: { border: '0', borderTop: '1px solid #dedad0', margin: '24px 0' },
}
export const BrandHeader = ({ mode: _mode }: { mode?: 'auto' | 'light' | 'dark' }) => (
  <Section style={{ backgroundColor: '#ffffff', padding: '0', margin: '0', lineHeight: '0', fontSize: '0' }}>
    <Img src={LIGHT_BRAND_URL} width="600" height="73" alt="BitwellForge" style={{ display: 'block', width: '100%', maxWidth: '600px', height: 'auto', border: '0' }} />
  </Section>
)

export type FooterKind = 'recruitment' | 'internal' | 'account' | 'contact' | 'contact-internal' | 'audit' | 'purchase'

const COPY: Record<FooterKind, string> = {
  audit: 'You are receiving this email in connection with your Revenue Infrastructure Audit engagement with BitwellForge. Your information is handled under our Privacy Policy.',
  purchase: 'You are receiving this email because you purchased the Forge Vault from BitwellForge. For information about how we handle personal data, please read our Privacy Policy.',
  recruitment: 'You are receiving this email because you submitted an application to BitwellForge. This message confirms receipt of your application and relates to the recruitment process. For information about how we handle personal data, please read our Privacy Policy.',
  internal: 'This is an internal recruitment notice generated when a candidate submits an application through the BitwellForge Careers page. Candidate data is handled under our Privacy Policy.',
  account: 'You are receiving this email because an action was requested on your BitwellForge account. It is a service message related to account access. For information about how we handle personal data, please read our Privacy Policy.',
  contact: 'You are receiving this email because you sent an enquiry through the BitwellForge Contact page. This message confirms receipt of your enquiry. For information about how we handle personal data, please read our Privacy Policy.',
  'contact-internal': 'This is an internal notice generated when a visitor submits an enquiry through the BitwellForge Contact page. Enquiry data is handled under our Privacy Policy.',
}

const CONTACT: Record<FooterKind, string> = {
  audit: 'support@bitwellforge.com',
  purchase: 'support@bitwellforge.com',
  recruitment: 'careers@bitwellforge.com',
  internal: 'careers@bitwellforge.com',
  account: 'support@bitwellforge.com',
  contact: 'business@bitwellforge.com',
  'contact-internal': 'business@bitwellforge.com',
}

/** Shared sign-off and privacy footer; email preferences remain managed by Lovable. */
export const BrandFooter = ({ kind }: { kind: FooterKind }) => (
  <Section style={{ paddingTop: '6px', textAlign: 'left' }}>
    <Text style={EMAIL_STYLE.text}>Regards,<br />{kind === 'recruitment' || kind === 'internal' ? 'BitwellForge Careers' : 'BitwellForge'}</Text>
    <Hr style={EMAIL_STYLE.divider} />
    <Text style={EMAIL_STYLE.legal}>BitwellForge<br />Revenue Infrastructure Consulting</Text>
    <Text style={EMAIL_STYLE.legal}>{COPY[kind]}</Text>
    <Text style={EMAIL_STYLE.legal}>
      <Link href={`mailto:${CONTACT[kind]}`} style={EMAIL_STYLE.link}>{CONTACT[kind]}</Link><br />
      <Link href={PRIVACY_URL} style={EMAIL_STYLE.link}>Privacy Policy</Link>
    </Text>
  </Section>
)
