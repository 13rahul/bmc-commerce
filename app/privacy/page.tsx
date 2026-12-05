import { PolicyLayout } from '@/components/PolicyLayout';

export default function PrivacyPage() {
  return (
    <PolicyLayout title="Privacy">
      <p>We collect email addresses for drop notifications and newsletters, and order details needed to fulfil purchases (name, address, phone, payment reference).</p>
      <p>Payment card data is handled by Razorpay; we do not store full card numbers on our servers.</p>
      <p>You can ask to be removed from marketing lists at any time. Order records are kept as required for accounting and support.</p>
    </PolicyLayout>
  );
}
