# Assessment 08: Media Integrations

## 1. Integrated External Services
1. **Object Storage Driver (`storageDriver.ts`)**:
   - Generates presigned upload URLs with 15-minute TTLs.
   - Manages raw master asset paths and processed rendition storage.
2. **CDN Signed URL Generator (`cdnSigner.ts`)**:
   - Implements time-limited signed URL generation (with optional IP address binding) using HMAC-SHA256 signatures.
3. **Payment Sandbox & Webhooks (`paymentSandbox.ts` & `subscriptionService.ts`)**:
   - Simulates Stripe subscription lifecycle events (`customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`).
   - Validates webhook signatures using `STRIPE_SANDBOX_SECRET`.
   - Automatically revokes active playback sessions when a `customer.subscription.deleted` webhook arrives.
4. **Email Notification Service (`emailService.ts`)**:
   - Emits structured notification events for welcome emails, plan upgrades, payment failures, and concurrent screen warnings.
