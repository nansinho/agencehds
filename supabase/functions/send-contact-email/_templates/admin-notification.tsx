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
} from 'https://esm.sh/@react-email/components@0.0.22';
import * as React from 'https://esm.sh/react@18.3.1';

interface AdminNotificationProps {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  timestamp: string;
}

export const AdminNotificationEmail = ({
  name,
  email,
  phone,
  subject,
  message,
  timestamp,
}: AdminNotificationProps) => (
  <Html>
    <Head />
    <Preview>🔔 Nouveau message de contact - {name}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={h1}>🔔 Nouveau message de contact</Heading>
        </Section>
        <Section style={content}>
          <Heading style={h2}>Informations du contact</Heading>
          <Section style={infoBox}>
            <Text style={infoText}><strong>Nom :</strong> {name}</Text>
            <Text style={infoText}>
              <strong>Email :</strong> <Link href={`mailto:${email}`} style={link}>{email}</Link>
            </Text>
            {phone && (
              <Text style={infoText}><strong>Téléphone :</strong> {phone}</Text>
            )}
          </Section>
          
          <Heading style={h3}>Sujet : {subject}</Heading>
          <Section style={messageBox}>
            <Text style={messageText}>{message}</Text>
          </Section>
          
          <Text style={timestampText}>
            Message reçu le {timestamp}
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default AdminNotificationEmail;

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
  fontSize: '26px',
  fontWeight: 'bold',
  margin: '0',
  padding: '0',
};

const h2 = {
  color: '#0F172A',
  fontSize: '20px',
  fontWeight: '600',
  margin: '0 0 16px 0',
};

const h3 = {
  color: '#0F172A',
  fontSize: '18px',
  fontWeight: '600',
  margin: '24px 0 12px 0',
};

const content = {
  padding: '30px',
  backgroundColor: '#f9fafb',
  borderRadius: '0 0 8px 8px',
};

const infoBox = {
  backgroundColor: '#ffffff',
  padding: '20px',
  borderLeft: '4px solid #0F172A',
  margin: '16px 0',
  borderRadius: '4px',
};

const infoText = {
  color: '#333333',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 8px 0',
};

const link = {
  color: '#1E40AF',
  textDecoration: 'underline',
};

const messageBox = {
  backgroundColor: '#ffffff',
  padding: '20px',
  borderLeft: '4px solid #0F172A',
  margin: '16px 0',
  borderRadius: '4px',
};

const messageText = {
  color: '#333333',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0',
  whiteSpace: 'pre-wrap' as const,
};

const timestampText = {
  color: '#6b7280',
  fontSize: '14px',
  marginTop: '30px',
  margin: '30px 0 0 0',
};
