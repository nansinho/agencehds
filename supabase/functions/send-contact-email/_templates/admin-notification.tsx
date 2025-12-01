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

interface AdminNotificationProps {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  timestamp: string;
  siteName: string;
  siteUrl: string;
}

export const AdminNotificationEmail = ({
  name,
  email,
  phone,
  subject,
  message,
  timestamp,
  siteName,
  siteUrl,
}: AdminNotificationProps) => (
  <Html>
    <Head />
    <Preview>🔔 Nouveau message de contact - {name}</Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Header */}
        <Section style={header}>
          <Heading style={h1}>🔔 Nouveau message de contact</Heading>
          <Text style={headerSubtext}>Via le formulaire du site {siteName}</Text>
        </Section>
        
        {/* Main Content */}
        <Section style={content}>
          {/* Contact Information */}
          <Heading style={h2}>Informations du contact</Heading>
          <Section style={infoBox}>
            <Text style={infoText}><strong>Nom :</strong> {name}</Text>
            <Text style={infoText}>
              <strong>Email :</strong> <Link href={`mailto:${email}`} style={link}>{email}</Link>
            </Text>
            {phone && (
              <Text style={infoText}>
                <strong>Téléphone :</strong> <Link href={`tel:${phone.replace(/\s/g, '')}`} style={link}>{phone}</Link>
              </Text>
            )}
          </Section>
          
          {/* Message */}
          <Heading style={h3}>Sujet : {subject}</Heading>
          <Section style={messageBox}>
            <Text style={messageText}>{message}</Text>
          </Section>
          
          {/* Quick Actions */}
          <Section style={actionSection}>
            <Link href={`mailto:${email}?subject=Re: ${subject}`} style={primaryButton}>
              Répondre par email
            </Link>
            {phone && (
              <Link href={`tel:${phone.replace(/\s/g, '')}`} style={secondaryButton}>
                Appeler
              </Link>
            )}
          </Section>
          
          <Text style={timestampText}>
            📅 Message reçu le {timestamp}
          </Text>
        </Section>

        <Hr style={hr} />

        {/* Footer */}
        <Section style={footer}>
          <div style={logoCircle}>
            <span style={logoText}>H</span>
          </div>
          <Text style={footerSiteName}>{siteName}</Text>
          <Text style={footerText}>
            Cet email a été généré automatiquement par le système de contact du site.
          </Text>
          <Link href={`${siteUrl}/admin`} style={footerLink}>
            Accéder au tableau de bord admin
          </Link>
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
  border: '1px solid #e5e7eb',
};

const header = {
  background: 'linear-gradient(135deg, #0F172A 0%, #1E40AF 100%)',
  padding: '40px 30px',
  textAlign: 'center' as const,
};

const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '0 0 8px 0',
  padding: '0',
};

const headerSubtext = {
  color: '#93c5fd',
  fontSize: '14px',
  margin: '0',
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
  padding: '40px 30px',
};

const infoBox = {
  backgroundColor: '#f8fafc',
  padding: '20px',
  borderLeft: '4px solid #1E40AF',
  margin: '16px 0',
  borderRadius: '4px',
};

const infoText = {
  color: '#333333',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 10px 0',
};

const link = {
  color: '#1E40AF',
  textDecoration: 'underline',
};

const messageBox = {
  backgroundColor: '#f8fafc',
  padding: '20px',
  borderLeft: '4px solid #1E40AF',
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

const actionSection = {
  margin: '32px 0',
  textAlign: 'center' as const,
};

const primaryButton = {
  display: 'inline-block',
  padding: '12px 24px',
  backgroundColor: '#1E40AF',
  color: '#ffffff',
  textDecoration: 'none',
  borderRadius: '6px',
  margin: '0 8px',
  fontSize: '14px',
  fontWeight: '600',
};

const secondaryButton = {
  display: 'inline-block',
  padding: '12px 24px',
  backgroundColor: '#0F172A',
  color: '#ffffff',
  textDecoration: 'none',
  borderRadius: '6px',
  margin: '0 8px',
  fontSize: '14px',
  fontWeight: '600',
};

const timestampText = {
  color: '#6b7280',
  fontSize: '14px',
  marginTop: '30px',
  margin: '30px 0 0 0',
  textAlign: 'center' as const,
};

const hr = {
  borderColor: '#e5e7eb',
  margin: '0',
};

const footer = {
  padding: '30px',
  backgroundColor: '#f8fafc',
  textAlign: 'center' as const,
};

const logoCircle = {
  width: '50px',
  height: '50px',
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #0F172A 0%, #1E40AF 100%)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '12px',
};

const logoText = {
  color: '#ffffff',
  fontSize: '24px',
  fontWeight: 'bold',
};

const footerSiteName = {
  color: '#0F172A',
  fontSize: '18px',
  fontWeight: 'bold',
  margin: '0 0 12px 0',
};

const footerText = {
  color: '#6b7280',
  fontSize: '13px',
  lineHeight: '1.5',
  margin: '0 0 16px 0',
};

const footerLink = {
  color: '#1E40AF',
  fontSize: '14px',
  textDecoration: 'none',
  fontWeight: '500',
};
