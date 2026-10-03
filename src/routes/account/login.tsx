import { createFileRoute } from '@tanstack/react-router';
import AccountForm, { AccountFormLink } from '@/components/shopify/account-form';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/account/login')({
  head: () => seo({ title: 'Sign in' }),
  component: LoginPage,
});

function LoginPage() {
  return (
    <main className="max-w-screen-2xl mx-auto w-full px-8 py-16">
      <AccountForm
        title="Sign in"
        fields={[
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            autoComplete: 'current-password',
          },
        ]}
        submitLabel="Sign in"
        endpoint="/api/account/login"
        redirectTo="/account"
        footer={
          <>
            <span>
              New here?{' '}
              <AccountFormLink to="/account/register">
                Create an account
              </AccountFormLink>
            </span>
            <AccountFormLink to="/account/recover">
              Forgot your password?
            </AccountFormLink>
          </>
        }
      />
    </main>
  );
}
