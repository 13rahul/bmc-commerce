import { PolicyLayout } from '@/components/PolicyLayout';

export default function TermsPage() {
  return (
    <PolicyLayout title="Terms">
      <p>By placing an order you agree that product renders may differ slightly from final production, prices are in INR, and stock is subject to availability.</p>
      <p>Beardman Company Pvt Ltd reserves the right to cancel orders that cannot be fulfilled and to refund the amount paid.</p>
      <p>These terms are governed by the laws of India.</p>
    </PolicyLayout>
  );
}
