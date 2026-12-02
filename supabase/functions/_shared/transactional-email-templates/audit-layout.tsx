import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { BrandFooter, BrandHeader, BrandFonts, BODY_FONT, DISPLAY_FONT, NAVY, EMAIL_STYLE } from '../email-brand.tsx'

export const AUDIT_SITE = 'https://www.bitwellforge.com'

export const AuditEmail = ({ preview, title, children, cta, internal }: {
  preview: string; title: string; children: React.ReactNode; cta?: { href: string; label: string }[]; internal?: boolean
}) => (
  <Html lang="en" dir="ltr">
    <Head><BrandFonts /></Head>
    <Preview>{preview}</Preview>
    <Body style={a.body}>
      <Container style={a.container}>
        <BrandHeader />
        <Section style={a.content}>
          <Heading style={a.h1}>{title}</Heading>
          {children}
          {cta?.map((c, i) => (
            <Section key={c.href} style={{ margin: '0 0 12px' }}>
              <Button href={c.href} style={i === 0 ? a.primary : a.secondary}>{c.label}</Button>
            </Section>
          ))}
          <BrandFooter kind={internal ? 'contact-internal' : 'contact'} />
        </Section>
      </Container>
    </Body>
  </Html>
)

export const P = ({ children }: { children: React.ReactNode }) => <Text style={a.text}>{children}</Text>
export const Label = ({ children }: { children: React.ReactNode }) => <Text style={a.label}>{children}</Text>

const a = {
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
