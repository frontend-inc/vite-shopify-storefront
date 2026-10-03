// The API surface, mounted ahead of TanStack Start in src/server.ts.
import { Hono } from 'hono';
import { account } from './account';

const app = new Hono().basePath('/api');

app.route('/account', account);

app.notFound((c) => c.json({ error: 'Not found' }, 404));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Something went wrong. Please try again.' }, 500);
});

export default app;
