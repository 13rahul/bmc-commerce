import { PolicyLayout } from '@/components/PolicyLayout';

export default function FaqPage() {
  return (
    <PolicyLayout title="FAQ">
      <p>
        <strong className="text-paper">When do products go on sale?</strong>
        <br />
        When an item is marked Available in admin, Add to cart appears on the site. Coming soon items keep Notify me.
      </p>
      <p>
        <strong className="text-paper">Do you ship outside India?</strong>
        <br />
        International shipping will be announced later. Today we focus on India.
      </p>
      <p>
        <strong className="text-paper">How do I track my order?</strong>
        <br />
        Sign in and open My orders, or use the tracking link in your shipment email.
      </p>
    </PolicyLayout>
  );
}
