/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandFooter, BrandHeader, BrandFonts, BODY_FONT, DISPLAY_FONT, EMAIL_STYLE } from '../email-brand.tsx'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head><BrandFonts /></Head>
    <Preview>Your verification code</Preview>
    <Body style={main}>
      <Container style={container}>
        <BrandHeader />
        <Section style={EMAIL_STYLE.content}>
        <Heading style={h1}>Verify your identity</Heading>
        <Text style={text}>An identity verification code was requested for your BitwellForge account. Use the code below to continue:</Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={footer}>
          This code will expire shortly. If you did not request this, you can
          safely ignore this email.
        </Text>
        <BrandFooter kind="account" />
        </Section>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail

const main = EMAIL_STYLE.body
const container = EMAIL_STYLE.container
const h1 = EMAIL_STYLE.heading
const text = EMAIL_STYLE.text
const button = EMAIL_STYLE.button
const footer = EMAIL_STYLE.foot
const codeStyle = { ...EMAIL_STYLE.text, fontSize: '24px', letterSpacing: '4px', fontWeight: 500 }
const link = EMAIL_STYLE.link
