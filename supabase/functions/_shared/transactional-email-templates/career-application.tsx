import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { BrandFooter, BrandHeader, BrandFonts, BODY_FONT, DISPLAY_FONT, EMAIL_STYLE } from '../email-brand.tsx'
import type { TemplateEntry } from './registry.ts'

interface Props {
  roleTitle?: string
  name?: string
  email?: string
  linkedin?: string
  audio?: string
  resumeLink?: string
  summary?: string
  reference?: string
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Section style={row}>
    <Text style={labelS}>{label}</Text>
    <Text style={value}>{children}</Text>
  </Section>
)

const Email = ({ roleTitle, name, email, linkedin, audio, resumeLink, summary, reference }: Props) => (
  <Html lang="en" dir="ltr">
    <Head><BrandFonts /></Head>
    <Preview>{`New candidacy: ${roleTitle ?? 'Mandate'} from ${name ?? 'a candidate'}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <BrandHeader />
        <Section style={EMAIL_STYLE.content}>
        <Heading style={h1}>Application Received</Heading>
        <Text style={EMAIL_STYLE.text}>A candidate has submitted an application through BitwellForge Careers. Please review the information below.</Text>
        <Row label="Position">{roleTitle ?? 'Not provided'}</Row>
        <Row label="Candidate">{name ?? 'Not provided'}</Row>
        <Row label="Email">{email ? <Link href={`mailto:${email}`} style={link}>{email}</Link> : 'Not provided'}</Row>
        <Row label="LinkedIn">{linkedin ? <Link href={linkedin} style={link}>{linkedin}</Link> : 'Not provided'}</Row>
        <Row label="Audio brief">{audio ? <Link href={audio} style={link}>{audio}</Link> : 'Not provided'}</Row>
        <Row label="Resume">{resumeLink ? <><Link href={resumeLink} style={link}>Download PDF</Link> (link valid 30 days)</> : 'Not provided'}</Row>
        <Row label="Summary">{summary || 'Not provided'}</Row>
        {reference && <Text style={foot}>Application reference {reference}</Text>}
        <BrandFooter kind="internal" />
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `[Candidacy Submission] ${d.roleTitle ?? 'Mandate'}, ${d.name ?? 'Candidate'}`,
  displayName: 'Careers application notice',
  to: 'careers@bitwellforge.com',
  previewData: { roleTitle: 'Associate, Account Intelligence', name: 'Jane Doe', email: 'jane@example.com', linkedin: 'https://linkedin.com/in/janedoe', summary: 'Ten years in B2B advisory.', reference: 'abc123' },
} satisfies TemplateEntry

const main = EMAIL_STYLE.body
const container = EMAIL_STYLE.container
const eyebrow = EMAIL_STYLE.label
const h1 = EMAIL_STYLE.heading
const row = { margin: '0 0 24px' }
const labelS = EMAIL_STYLE.label
const value = { ...EMAIL_STYLE.text, margin: '0', whiteSpace: 'pre-wrap' as const, overflowWrap: 'anywhere' as const }
const link = EMAIL_STYLE.link
const hr = { border: '0', margin: '24px 0 12px' }
const foot = EMAIL_STYLE.foot
