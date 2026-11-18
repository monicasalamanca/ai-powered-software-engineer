// Composition root: the only place that touches the real process (port, env). Provided; not graded.
import { serve } from '@hono/node-server';
import { createApp } from './app';

const port = Number(process.env.PORT ?? 3000);

serve({ fetch: createApp().fetch, port }, (info) => {
  console.log(`order-tracker listening on http://localhost:${info.port}`);
});
