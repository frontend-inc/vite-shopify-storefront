import { createFileRoute } from '@tanstack/react-router';
import AccountForm from '@/components/shopify/account-form';
import { seo } from '@/lib/seo';

// Shopify's emailed reset link is /account/reset/{id}/{token}.
export const Route = createFileRoute('/account/reset/$id/$token')({
  head: () => seo({ title: 'Set a new password' }),
  component: ResetPage,
});

function ResetPage() {
  const { id, token } = Route.useParams();

  return (
    <main className="max-w-screen-2xl mx-auto w-full px-8 py-16">
      <AccountForm
        title="Set a new password"
        fields={[
          {
            name: 'password',
            label: 'New password',
            type: 'password',
            autoComplete: 'new-password',
          },
        ]}
        submitLabel="Save password"
        endpoint="/api/account/reset"
        extraPayload={{ id, resetToken: token }}
        redirectTo="/account"
      />
    </main>
  );
}
