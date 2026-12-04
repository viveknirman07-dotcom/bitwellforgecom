/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import { BrandFooter, BrandHeader, BrandFonts, BODY_FONT, DISPLAY_FONT, EMAIL_STYLE } from '../email-brand.tsx'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head>
      <BrandFonts />
    </Head>
    <Preview>Confirm your email for {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <BrandHeader />
        <Section style={EMAIL_STYLE.content}>
        <Heading style={h1}>Confirm your email</Heading>
        <Text style={text}>
          An account has been created for you on{' '}
          <Link href={siteUrl} style={link}>
            <strong>{siteName}</strong>
          </Link>
          .
        </Text>
        <Text style={text}>
          Please confirm your email address (
          <Link href={`mailto:${recipient}`} style={link}>
            {recipient}
          </Link>
          ) using the link below:
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Verify Email
        </Button>
        <Text style={footer}>
          If you did not create an account, you can safely ignore this email.
        </Text>
        <BrandFooter kind="account" />
        </Section>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail

const main = EMAIL_STYLE.body
const container = EMAIL_STYLE.container
const h1 = EMAIL_STYLE.heading
const text = EMAIL_STYLE.text
const button = EMAIL_STYLE.button
const footer = EMAIL_STYLE.foot
const codeStyle = { ...EMAIL_STYLE.text, fontSize: '24px', letterSpacing: '4px', fontWeight: 500 }
const link = EMAIL_STYLE.link
