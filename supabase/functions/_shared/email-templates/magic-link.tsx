/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandFooter, BrandHeader, BrandFonts, BODY_FONT, DISPLAY_FONT, EMAIL_STYLE } from '../email-brand.tsx'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head>
      <BrandFonts />
    </Head>
    <Preview>Your sign-in link for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <BrandHeader />
        <Section style={EMAIL_STYLE.content}>
        <Heading style={h1}>Your sign-in link</Heading>
        <Text style={text}>
          A sign-in link was requested for your account on {siteName}. Use the link below to sign in. This link is time-limited.
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Sign In
        </Button>
        <Text style={footer}>
          If you did not request this link, you can safely ignore this email.
        </Text>
        <BrandFooter kind="account" />
        </Section>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail

const main = EMAIL_STYLE.body
const container = EMAIL_STYLE.container
const h1 = EMAIL_STYLE.heading
const text = EMAIL_STYLE.text
const button = EMAIL_STYLE.button
const footer = EMAIL_STYLE.foot
const codeStyle = { ...EMAIL_STYLE.text, fontSize: '24px', letterSpacing: '4px', fontWeight: 500 }
const link = EMAIL_STYLE.link
