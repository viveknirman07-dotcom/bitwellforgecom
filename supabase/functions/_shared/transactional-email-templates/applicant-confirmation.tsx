import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { BODY_FONT, BrandFonts, BrandFooter, BrandHeader, DISPLAY_FONT, NAVY, EMAIL_STYLE } from '../email-brand.tsx'

export const WEBSITE_URL = 'https://bitwellforge.com'
export const LINKEDIN_URL = 'https://www.linkedin.com/company/bitwellforge/'

interface Props { name?: string; roleTitle?: string }

const Email = ({ name, roleTitle }: Props) => (
  <Html lang="en" dir="ltr">
    <Head><BrandFonts /></Head>
    <Preview>Your application has been received by BitwellForge Careers.</Preview>
    <Body style={styles.body}>
      <Container style={styles.container}>
        <BrandHeader />
        <Section style={styles.content}>
          <Heading style={styles.heading}>APPLICATION RECEIVED</Heading>
          <Text style={styles.text}>Dear {name?.trim() || 'Applicant'},</Text>
          <Text style={styles.text}>Thank you for your interest in BitwellForge.</Text>
          <Text style={styles.text}>We are writing to confirm that your application for the position of {roleTitle?.trim() || 'your selected position'} has been successfully received.</Text>
          <Text style={styles.text}>Our team will carefully review your application. If your profile is shortlisted, you can expect to hear from us by email within 3–5 business days.</Text>
          <Text style={styles.text}>Please note that this confirmation acknowledges receipt of your application and does not guarantee shortlisting or selection.</Text>
          <Text style={styles.text}>Thank you for taking the time to apply to BitwellForge.</Text>
          <Text style={styles.text}>We appreciate your interest in being part of our work.</Text>
          <Text style={styles.text}>Regards,<br />BitwellForge Careers</Text>
          <Section style={styles.actions}>
            <Section style={styles.action}><Button href={WEBSITE_URL} style={styles.primary}>Visit Our Website</Button></Section>
            <Section style={styles.action}><Button href={LINKEDIN_URL} style={styles.secondary}>Connect With Us on LinkedIn</Button></Section>
          </Section>
          <BrandFooter kind="recruitment" />
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Application Received | BitwellForge Careers',
  displayName: 'Applicant receipt confirmation',
  previewData: { name: 'Alex Morgan', roleTitle: 'Associate, Account Intelligence & C-Suite Origination' },
} satisfies TemplateEntry

const styles = {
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
