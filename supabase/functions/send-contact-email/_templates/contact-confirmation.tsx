import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from 'https://esm.sh/@react-email/components@0.0.22';
import * as React from 'https://esm.sh/react@18.3.1';

interface ContactConfirmationProps {
  name: string;
  subject: string;
  message: string;
  siteName: string;
  footerText: string;
}

export const ContactConfirmationEmail = ({
  name,
  subject,
  message,
  siteName,
  footerText,
}: ContactConfirmationProps) => (
  <Html>
    <Head />
    <Preview>Nous avons bien reçu votre message - {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={h1}>{siteName}</Heading>
        </Section>
        <Section style={content}>
          <Heading style={h2}>Bonjour {name},</Heading>
          <Text style={text}>
            Nous avons bien reçu votre message concernant : <strong>{subject}</strong>
          </Text>
          <Text style={text}>
            Notre équipe va l'examiner et vous répondra dans les plus brefs délais.
          </Text>
          <Section style={messageBox}>
            <Text style={messageLabel}>Récapitulatif de votre message :</Text>
            <Text style={messageContent}><strong>Sujet :</strong> {subject}</Text>
            <Text style={messageContent}><strong>Message :</strong></Text>
            <Text style={messageContent}>{message}</Text>
          </Section>
          <Text style={text}>
            Si vous avez d'autres questions, n'hésitez pas à nous contacter.
          </Text>
        </Section>
        <Hr style={hr} />
        <Section style={footer}>
          <Text style={footerText_style}>{footerText}</Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default ContactConfirmationEmail;

const main = {
  backgroundColor: '#f5f5f5',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '0',
  maxWidth: '600px',
};

const header = {
  background: 'linear-gradient(135deg, #0F172A 0%, #1E40AF 100%)',
  padding: '30px',
  textAlign: 'center' as const,
  borderRadius: '8px 8px 0 0',
};

const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '0',
  padding: '0',
};

const h2 = {
  color: '#0F172A',
  fontSize: '22px',
  fontWeight: '600',
  margin: '0 0 20px 0',
};

const content = {
  padding: '30px',
  backgroundColor: '#f9fafb',
  borderRadius: '0 0 8px 8px',
};

const text = {
  color: '#333333',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '0 0 16px 0',
};

const messageBox = {
  backgroundColor: '#ffffff',
  padding: '20px',
  borderLeft: '4px solid #0F172A',
  margin: '20px 0',
  borderRadius: '4px',
};

const messageLabel = {
  color: '#0F172A',
  fontSize: '16px',
  fontWeight: 'bold',
  margin: '0 0 12px 0',
};

const messageContent = {
  color: '#333333',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 8px 0',
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '0',
};

const footer = {
  padding: '20px 30px',
  textAlign: 'center' as const,
};

const footerText_style = {
  color: '#6b7280',
  fontSize: '13px',
  lineHeight: '1.5',
  margin: '0',
};
