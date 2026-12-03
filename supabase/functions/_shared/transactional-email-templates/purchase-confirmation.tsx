import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import { BrandFonts, BrandFooter, BrandHeader, EMAIL_STYLE, SITE } from '../email-brand.tsx'
import type { TemplateEntry } from './registry.ts'
interface Props { name?: string; currency?: string; amount?: string; orderId?: string }
const Email = ({ name, currency, amount, orderId }: Props) => (
  <Html lang="en" dir="ltr">
    <Head><BrandFonts /></Head>
    <Preview>Your Forge Vault purchase is confirmed.</Preview>
    <Body style={EMAIL_STYLE.body}>
      <Container style={EMAIL_STYLE.container}>
        <BrandHeader />
        <Section style={EMAIL_STYLE.content}>
          <Heading style={EMAIL_STYLE.heading}>Your Forge Vault purchase is confirmed</Heading>
          <Text style={EMAIL_STYLE.text}>Dear {name?.trim() || 'Client'},</Text>
          <Text style={EMAIL_STYLE.text}>Your payment of {currency} {amount} has been verified and lifetime access to the Forge Vault has been issued to this email address.</Text>
          <Text style={EMAIL_STYLE.text}>If this is your first purchase, use the password link sent separately to set a password, then sign in.</Text>
          <Text style={EMAIL_STYLE.label}>Order reference {orderId?.slice(0, 8)}</Text>
          <Button href={`${SITE}/vault`} style={EMAIL_STYLE.button}>Open the Forge Vault</Button>
          <BrandFooter kind="purchase" />
        </Section>
      </Container>
    </Body>
  </Html>
)
export const template = {
  component: Email,
  subject: 'Your Forge Vault purchase is confirmed',
  displayName: 'Purchase confirmation',
  previewData: { name: 'Alex Morgan', currency: 'USD', amount: '299', orderId: '00000000-0000-4000-8000-000000000000' },
} satisfies TemplateEntry
