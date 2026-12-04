import * as React from 'npm:react@18.3.1'
import { Hr, Img, Link, Section, Text } from 'npm:@react-email/components@0.0.22'

import regularBody from './email-assets/Montserrat-Regular.woff.asset.json' with { type: 'json' }
import regularDisplay from './email-assets/CormorantGaramond-Regular.woff.asset.json' with { type: 'json' }
import semiboldDisplay from './email-assets/CormorantGaramond-SemiBold.woff.asset.json' with { type: 'json' }
import boldDisplay from './email-assets/CormorantGaramond-Bold.woff.asset.json' with { type: 'json' }
import mediumBody from './email-assets/Montserrat-Medium.woff.asset.json' with { type: 'json' }
import semiboldBody from './email-assets/Montserrat-SemiBold.woff.asset.json' with { type: 'json' }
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
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <Font fontFamily="Montserrat" fallbackFontFamily="Arial" webFont={{ url: `${SITE}${regularBody.url}`, format: 'woff' }} fontWeight={400} fontStyle="normal" />
  <Font fontFamily="Cormorant Garamond" fallbackFontFamily="Georgia" webFont={{ url: `${SITE}${regularDisplay.url}`, format: 'woff' }} fontWeight={400} fontStyle="normal" />
  <Font fontFamily="Cormorant Garamond" fallbackFontFamily="Georgia" webFont={{ url: `${SITE}${semiboldDisplay.url}`, format: 'woff' }} fontWeight={600} fontStyle="normal" />
  <Font fontFamily="Cormorant Garamond" fallbackFontFamily="Georgia" webFont={{ url: `${SITE}${boldDisplay.url}`, format: 'woff' }} fontWeight={700} fontStyle="normal" />
  <Font fontFamily="Montserrat" fallbackFontFamily="Arial" webFont={{ url: `${SITE}${mediumBody.url}`, format: 'woff' }} fontWeight={500} fontStyle="normal" />
  <Font fontFamily="Montserrat" fallbackFontFamily="Arial" webFont={{ url: `${SITE}${semiboldBody.url}`, format: 'woff' }} fontWeight={600} fontStyle="normal" />
</>
export const IVORY = '#fbfaf6'
export const EMAIL_STYLE = {
  body: { backgroundColor: '#ffffff', margin: '0', padding: '0', fontFamily: BODY_FONT, fontWeight: 400, color: NAVY, WebkitTextSizeAdjust: '100%' },
  container: { width: '100%', maxWidth: '600px', margin: '0 auto', padding: '0', backgroundColor: IVORY },
  content: { padding: '24px 24px 28px', backgroundColor: IVORY, textAlign: 'left' as const },
  heading: { fontFamily: DISPLAY_FONT, fontSize: '31px', fontWeight: 600, lineHeight: '36px', margin: '0 0 16px', color: NAVY, letterSpacing: '0' },
  sectionHeading: { fontFamily: DISPLAY_FONT, fontSize: '22px', fontWeight: 600, lineHeight: '28px', margin: '20px 0 10px', color: NAVY, letterSpacing: '0' },
  text: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '16px', lineHeight: '25px', margin: '0 0 14px', color: NAVY, overflowWrap: 'anywhere' as const },
  label: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '13px', lineHeight: '19px', margin: '0 0 4px', color: MUTED, letterSpacing: '0' },
  button: { fontFamily: BODY_FONT, fontWeight: 500, fontSize: '16px', lineHeight: '24px', color: NAVY, textDecoration: 'underline', backgroundColor: 'transparent', padding: '0', margin: '0 0 16px', border: '0', borderRadius: '0', maxWidth: '100%', whiteSpace: 'normal' as const, overflowWrap: 'anywhere' as const },
  foot: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '14px', lineHeight: '21px', margin: '0 0 12px', color: MUTED, overflowWrap: 'anywhere' as const },
  legal: { fontFamily: BODY_FONT, fontWeight: 400, fontSize: '12px', lineHeight: '18px', margin: '0 0 8px', color: MUTED, overflowWrap: 'anywhere' as const },
  link: { fontFamily: BODY_FONT, fontWeight: 500, color: NAVY, textDecoration: 'underline', overflowWrap: 'anywhere' as const },
  divider: { border: '0', borderTop: '1px solid #dedad0', margin: '18px 0 14px' },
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
