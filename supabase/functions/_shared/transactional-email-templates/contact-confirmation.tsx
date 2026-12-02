import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { BrandFooter, BrandHeader, BrandFonts, BODY_FONT, DISPLAY_FONT, NAVY, EMAIL_STYLE } from '../email-brand.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props { name?: string; service?: string }

const Email = ({ name, service }: Props) => (
  <Html lang="en" dir="ltr">
    <Head><BrandFonts /></Head>
    <Preview>Your enquiry has been received by BitwellForge.</Preview>
    <Body style={s.body}>
      <Container style={s.container}>
        <BrandHeader />
        <Section style={s.content}>
          <Heading style={s.h1}>Enquiry Received</Heading>
          <Text style={s.text}>Dear {name?.trim() || 'there'},</Text>
          <Text style={s.text}>Thank you for contacting BitwellForge. This confirms that your enquiry regarding {service?.trim() || 'our work'} has been received.</Text>
          <Text style={s.text}>A member of our team will review it and reply to you by email.</Text>
          <Text style={s.text}>Regards,<br />BitwellForge</Text>
          <BrandFooter kind="contact" />
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Enquiry Received | BitwellForge',
  displayName: 'Contact enquiry confirmation',
  previewData: { name: 'Alex Morgan', service: 'General Inquiry' },
} satisfies TemplateEntry

const s = {
  body: EMAIL_STYLE.body,
  container: EMAIL_STYLE.container,
  content: EMAIL_STYLE.content,
  h1: EMAIL_STYLE.heading,
  heading: EMAIL_STYLE.heading,
  text: { ...EMAIL_STYLE.text, whiteSpace: 'pre-wrap' as const },
  value: { ...EMAIL_STYLE.text, whiteSpace: 'pre-wrap' as const },
  label: EMAIL_STYLE.label,
  primary: EMAIL_STYLE.button,
  secondary: EMAIL_STYLE.button,
  actions: { padding: '0' },
  action: { margin: '0 0 12px' },
}
