import React, { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ACCOUNT_QUERY_KEY,
  sessionQueryOptions,
} from '@/hooks/use-account';
import { Button } from '@/components/ui/button';
import { RiUserLine } from '@remixicon/react';

const AccountMenu: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  // The token lives in an httpOnly cookie, so the signed-in state has to come
  // from the server rather than being read directly.
  const { data: customer } = useQuery(sessionQueryOptions());

  const handleSignOut = async () => {
    setOpen(false);
    await fetch('/api/account/logout', { method: 'POST' });
    queryClient.removeQueries({ queryKey: ACCOUNT_QUERY_KEY });
    queryClient.setQueryData(sessionQueryOptions().queryKey, null);
    await navigate({ to: '/' });
  };

  // Signed out: straight to the sign-in page, no menu.
  if (!customer) {
    return (
      <Button
        asChild
        variant="ghost"
        size="icon"
        aria-label="Sign in"
        className="rounded-full"
      >
        <Link to="/account/login">
          <RiUserLine className="size-5" />
        </Link>
      </Button>
    );
  }

  return (
    <div className="relative">
      <Button
        onClick={() => setOpen((prev) => !prev)}
        variant="ghost"
        size="icon"
        aria-label="Account menu"
        aria-expanded={open}
        className="rounded-full"
      >
        <RiUserLine className="size-5" />
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-1 w-60 rounded-md border border-border bg-background py-1 shadow-md">
            <div className="px-4 py-2">
              <p className="truncate text-sm font-medium text-foreground">
                {customer.firstName || customer.displayName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {customer.email}
              </p>
            </div>

            <div className="my-1 h-px bg-border" />

            <Link
              to="/account"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm text-foreground hover:bg-accent"
            >
              Order history
            </Link>
            <button
              onClick={handleSignOut}
              className="block w-full px-4 py-2 text-left text-sm text-foreground hover:bg-accent"
            >
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AccountMenu;
