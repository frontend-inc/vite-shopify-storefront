import { createFileRoute, redirect } from '@tanstack/react-router';
import OrderHistory from '@/components/shopify/order-history';
import { customerQueryOptions } from '@/hooks/use-account';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/account/')({
  // Private and dated per the visitor's timezone: load (and redirect) on the
  // server, render in the browser.
  ssr: 'data-only',
  loader: async ({ context: { queryClient } }) => {
    const customer = await queryClient
      .fetchQuery(customerQueryOptions())
      .catch(() => null);

    // No session, or an expired or revoked token: both read as signed out.
    if (!customer) throw redirect({ to: '/account/login' });

    return { customer };
  },
  head: () => seo({ title: 'Order history' }),
  component: AccountPage,
});

function AccountPage() {
  const { customer } = Route.useLoaderData();

  return (
    <main className="max-w-screen-2xl mx-auto w-full px-8 py-12">
      <h1 className="text-2xl md:text-3xl font-normal text-foreground">
        Order history
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {customer.displayName} · {customer.email}
      </p>

      <div className="mt-10">
        <OrderHistory customer={customer} />
      </div>
    </main>
  );
}
