import { createFileRoute } from '@tanstack/react-router';
import AccountForm from '@/components/shopify/account-form';
import { seo } from '@/lib/seo';

// Shopify's emailed activation link is /account/activate/{id}/{token}.
export const Route = createFileRoute('/account/activate/$id/$token')({
  head: () => seo({ title: 'Activate your account' }),
  component: ActivatePage,
});

function ActivatePage() {
  const { id, token } = Route.useParams();

  return (
    <main className="max-w-screen-2xl mx-auto w-full px-8 py-16">
      <AccountForm
        title="Activate your account"
        description="Choose a password to finish setting up your account."
        fields={[
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            autoComplete: 'new-password',
          },
        ]}
        submitLabel="Activate account"
        endpoint="/api/account/activate"
        extraPayload={{ id, activationToken: token }}
        redirectTo="/account"
      />
    </main>
  );
}
