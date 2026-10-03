import { createFileRoute } from '@tanstack/react-router';
import AccountForm, { AccountFormLink } from '@/components/shopify/account-form';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/account/register')({
  head: () => seo({ title: 'Create account' }),
  component: RegisterPage,
});

function RegisterPage() {
  return (
    <main className="max-w-screen-2xl mx-auto w-full px-8 py-16">
      <AccountForm
        title="Create account"
        fields={[
          {
            name: 'firstName',
            label: 'First name',
            autoComplete: 'given-name',
            required: false,
          },
          {
            name: 'lastName',
            label: 'Last name',
            autoComplete: 'family-name',
            required: false,
          },
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            autoComplete: 'new-password',
          },
        ]}
        submitLabel="Create account"
        endpoint="/api/account/register"
        redirectTo="/account"
        footer={
          <span>
            Already have an account?{' '}
            <AccountFormLink to="/account/login">Sign in</AccountFormLink>
          </span>
        }
      />
    </main>
  );
}
