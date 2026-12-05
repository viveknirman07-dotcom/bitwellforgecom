import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Link, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { BrandFooter, BrandHeader, BrandFonts, BODY_FONT, DISPLAY_FONT, NAVY, EMAIL_STYLE } from '../email-brand.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props { name?: string; email?: string; phone?: string; company?: string; service?: string; challenge?: string; reference?: string }

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Section style={EMAIL_STYLE.field}>
    <Text style={s.label}>{label}</Text>
    <Text style={s.value}>{children}</Text>
  </Section>
)

const Email = ({ name, email, phone, company, service, challenge, reference }: Props) => (
  <Html lang="en" dir="ltr">
    <Head><BrandFonts /></Head>
    <Preview>{`New enquiry from ${name ?? 'a visitor'}`}</Preview>
    <Body style={s.body}>
      <Container style={s.container}>
        <BrandHeader />
        <Section style={s.content}>
          <Heading style={s.h1}>Contact Enquiry Received</Heading>
          <Text style={s.text}>A new enquiry has been submitted through the BitwellForge website. Please review the details below.</Text>
          <Field label="Area of interest">{service ?? 'General Inquiry'}</Field>
          <Field label="Name">{name ?? 'Not provided'}</Field>
          <Field label="Email">{email ? <Link href={`mailto:${email}`} style={EMAIL_STYLE.link}>{email}</Link> : 'Not provided'}</Field>
          <Field label="Phone">{phone ?? 'Not provided'}</Field>
          <Field label="Company">{company || 'Not provided'}</Field>
          <Field label="Current challenge">{challenge ?? 'Not provided'}</Field>
          {reference && <Text style={s.label}>Enquiry reference {reference}</Text>}
          <BrandFooter kind="contact-internal" />
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `[Contact Enquiry] ${d.service ?? 'General Inquiry'}, ${d.name ?? 'Visitor'}`,
  displayName: 'Contact enquiry notice',
  to: 'business@bitwellforge.com',
  previewData: { name: 'Alex Morgan', email: 'alex@example.com', phone: '+44 20 7946 0000', company: 'Morgan Advisory', service: 'General Inquiry', challenge: 'Pipeline depends on referrals.', reference: '00000000-0000-4000-8000-000000000000' },
} satisfies TemplateEntry

const s = {
  body: EMAIL_STYLE.body,
  container: EMAIL_STYLE.container,
  content: EMAIL_STYLE.content,
  h1: EMAIL_STYLE.heading,
  heading: EMAIL_STYLE.heading,
  text: { ...EMAIL_STYLE.text, whiteSpace: 'pre-wrap' as const },
  value: { ...EMAIL_STYLE.text, margin: '0', whiteSpace: 'pre-wrap' as const },
  label: EMAIL_STYLE.label,
  primary: EMAIL_STYLE.button,
  secondary: EMAIL_STYLE.button,
  actions: { padding: '0' },
  action: { margin: '0 0 12px' },
}
