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
  Img,
} from 'https://esm.sh/@react-email/components@0.0.22';
import * as React from 'https://esm.sh/react@18.3.1';

interface ContactConfirmationProps {
  name: string;
  subject: string;
  message: string;
  siteName: string;
  siteUrl: string;
  contactEmail: string;
  phone: string;
  address: string;
}

export const ContactConfirmationEmail = ({
  name,
  subject,
  message,
  siteName,
  siteUrl,
  contactEmail,
  phone,
  address,
}: ContactConfirmationProps) => (
  <Html>
    <Head />
    <Preview>Nous avons bien reçu votre message - {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Header with gradient */}
        <Section style={header}>
          <Heading style={h1}>{siteName}</Heading>
          <Text style={tagline}>Agence digitale spécialisée dans le développement web</Text>
        </Section>
        
        {/* Main Content */}
        <Section style={content}>
          <Heading style={h2}>Bonjour {name},</Heading>
          <Text style={text}>
            Nous avons bien reçu votre message concernant : <strong>{subject}</strong>
          </Text>
          <Text style={text}>
            Notre équipe va l&apos;examiner et vous répondra dans les plus brefs délais, généralement sous 24 heures.
          </Text>
          
          {/* Message recap box */}
          <Section style={messageBox}>
            <Text style={messageLabel}>Récapitulatif de votre message :</Text>
            <Text style={messageContent}><strong>Sujet :</strong> {subject}</Text>
            <Hr style={divider} />
            <Text style={messageContent}><strong>Message :</strong></Text>
            <Text style={messageContent}>{message}</Text>
          </Section>
          
          <Text style={text}>
            Si vous avez d&apos;autres questions, n&apos;hésitez pas à nous contacter directement à <Link href={`mailto:${contactEmail}`} style={link}>{contactEmail}</Link>
          </Text>
        </Section>

        <Hr style={hr} />

        {/* Footer with logo and contact info */}
        <Section style={footer}>
          {/* Logo */}
          <Section style={logoSection}>
            <div style={logoCircle}>
              <span style={logoText}>H</span>
            </div>
            <Text style={footerSiteName}>{siteName}</Text>
          </Section>

          {/* Contact Information */}
          <Section style={contactInfoSection}>
            <Text style={contactInfoItem}>
              📧 <Link href={`mailto:${contactEmail}`} style={footerLink}>{contactEmail}</Link>
            </Text>
            <Text style={contactInfoItem}>
              📞 <Link href={`tel:${phone.replace(/\s/g, '')}`} style={footerLink}>{phone}</Link>
            </Text>
            <Text style={contactInfoItem}>
              📍 {address}
            </Text>
            <Text style={contactInfoItem}>
              🌐 <Link href={siteUrl} style={footerLink}>{siteUrl}</Link>
            </Text>
          </Section>

          {/* Social Links */}
          <Section style={socialSection}>
            <Link href={siteUrl} style={socialButton}>Facebook</Link>
            <Link href={siteUrl} style={socialButton}>Twitter</Link>
            <Link href={siteUrl} style={socialButton}>LinkedIn</Link>
          </Section>

          <Hr style={divider} />

          <Text style={copyright}>
            © {new Date().getFullYear()} {siteName}. Tous droits réservés.
          </Text>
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
  border: '1px solid #e5e7eb',
};

const header = {
  background: 'linear-gradient(135deg, #0F172A 0%, #1E40AF 100%)',
  padding: '40px 30px',
  textAlign: 'center' as const,
};

const h1 = {
  color: '#ffffff',
  fontSize: '32px',
  fontWeight: 'bold',
  margin: '0 0 8px 0',
  padding: '0',
};

const tagline = {
  color: '#93c5fd',
  fontSize: '14px',
  margin: '0',
  fontWeight: '500',
};

const h2 = {
  color: '#0F172A',
  fontSize: '24px',
  fontWeight: '600',
  margin: '0 0 20px 0',
};

const content = {
  padding: '40px 30px',
};

const text = {
  color: '#333333',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '0 0 16px 0',
};

const link = {
  color: '#1E40AF',
  textDecoration: 'underline',
};

const messageBox = {
  backgroundColor: '#f8fafc',
  padding: '24px',
  borderLeft: '4px solid #1E40AF',
  margin: '24px 0',
  borderRadius: '4px',
};

const messageLabel = {
  color: '#0F172A',
  fontSize: '16px',
  fontWeight: 'bold',
  margin: '0 0 16px 0',
};

const messageContent = {
  color: '#333333',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 12px 0',
};

const divider = {
  borderColor: '#e5e7eb',
  margin: '16px 0',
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

const logoSection = {
  marginBottom: '24px',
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
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '0',
};

const contactInfoSection = {
  marginBottom: '24px',
};

const contactInfoItem = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '1.8',
  margin: '0 0 8px 0',
};

const footerLink = {
  color: '#1E40AF',
  textDecoration: 'none',
};

const socialSection = {
  marginBottom: '24px',
};

const socialButton = {
  display: 'inline-block',
  padding: '8px 16px',
  backgroundColor: '#0F172A',
  color: '#ffffff',
  textDecoration: 'none',
  borderRadius: '6px',
  margin: '0 4px',
  fontSize: '13px',
  fontWeight: '500',
};

const copyright = {
  color: '#9ca3af',
  fontSize: '13px',
  margin: '0',
};
