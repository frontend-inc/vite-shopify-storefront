import { createFileRoute } from '@tanstack/react-router';
import api from '@/server/app';

// Every /api/* request goes to the Hono app (src/server/app.ts), which owns
// the customer-account endpoints and their session cookie.
const handle = ({ request }: { request: Request }) => api.fetch(request);

export const Route = createFileRoute('/api/$')({
  server: {
    handlers: {
      GET: handle,
      POST: handle,
      PUT: handle,
      PATCH: handle,
      DELETE: handle,
    },
  },
});
