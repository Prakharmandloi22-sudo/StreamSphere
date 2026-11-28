import { storageDriver } from '../src/services/integrations/storageDriver';
import { cdnSigner } from '../src/services/integrations/cdnSigner';
import { emailService } from '../src/services/integrations/emailService';
import { paymentSandbox } from '../src/services/integrations/paymentSandbox';

describe('Assessment 08: Media Integrations (Storage, CDN, Email, Payment Sandbox)', () => {
  beforeEach(() => {
    emailService.clear();
  });

  it('should generate presigned upload URLs with expiration', async () => {
    const presigned = await storageDriver.createPresignedUpload('feature_film.mp4', 'video/mp4');
    expect(presigned.uploadUrl).toBeDefined();
    expect(presigned.storagePath).toContain('raw');
    expect(presigned.expiresInSeconds).toBe(900);
  });

  it('should generate signed CDN URLs and successfully verify cryptographic signature', () => {
    const signedUrl = cdnSigner.signUrl('/media/interstellar/master.m3u8', 300);
    expect(signedUrl).toContain('Signature=');
    expect(signedUrl).toContain('Expires=');

    // Extract signature & expiration from query
    const urlObj = new URL(signedUrl);
    const expires = parseInt(urlObj.searchParams.get('Expires') || '0', 10);
    const signature = urlObj.searchParams.get('Signature') || '';

    const isValid = cdnSigner.verifySignature({
      path: '/media/interstellar/master.m3u8',
      expires,
      signature
    });
    expect(isValid).toBe(true);
  });

  it('should reject tampered or expired CDN signatures', () => {
    const isValid = cdnSigner.verifySignature({
      path: '/media/interstellar/master.m3u8',
      expires: Math.floor(Date.now() / 1000) - 10, // Expired 10s ago
      signature: 'bad-signature'
    });
    expect(isValid).toBe(false);
  });

  it('should send and log email notifications in sandbox mode', async () => {
    const res = await emailService.send({
      to: 'viewer@streamsphere.tv',
      subject: 'Welcome to StreamSphere Standard Plan',
      template: 'WELCOME',
      data: { plan: 'standard' }
    });

    expect(res.success).toBe(true);
    expect(res.messageId).toBeDefined();
    expect(emailService.getSentMails().length).toBe(1);
    expect(emailService.getSentMails()[0].to).toBe('viewer@streamsphere.tv');
  });

  it('should generate properly signed Stripe webhook payloads', () => {
    const { payload, signature } = paymentSandbox.generateWebhookEvent(
      'customer.subscription.updated',
      'usr-viewer-01',
      'premium'
    );

    expect(payload.id).toBeDefined();
    expect(payload.type).toBe('customer.subscription.updated');
    expect(signature.length).toBe(64); // SHA-256 hex
  });
});
