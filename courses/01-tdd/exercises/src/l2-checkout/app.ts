import { Hono } from 'hono';
import { CartRepository } from './cart-repository';
import { CheckoutService, EmptyCartError, InvalidLineError } from './checkout-service';
import { type CartLine, UnknownDiscountError } from './pricing';

/**
 * POST   /carts/:cartId/items        body: { sku, unitPriceCents, quantity } → 201 { lines }
 * DELETE /carts/:cartId/items/:sku                                         → 204 | 404
 * GET    /carts/:cartId/quote?discount=CODE                                → 200 Totals
 * Errors: 400 { error } for bad JSON / invalid line / unknown discount; 409 { error } for an empty cart.
 */
export function createCheckoutApp(service = new CheckoutService(new CartRepository())): Hono {
  const app = new Hono();

  app.post('/carts/:cartId/items', async (c) => {
    let body: CartLine;
    try {
      body = await c.req.json<CartLine>();
    } catch {
      return c.json({ error: 'Body must be valid JSON' }, 400);
    }
    try {
      const lines = service.addItem(c.req.param('cartId'), body);
      return c.json({ lines }, 201);
    } catch (error) {
      if (error instanceof InvalidLineError) return c.json({ error: error.message }, 400);
      throw error;
    }
  });

  app.delete('/carts/:cartId/items/:sku', (c) => {
    const removed = service.removeItem(c.req.param('cartId'), c.req.param('sku'));
    return removed ? c.body(null, 204) : c.json({ error: 'Item not in cart' }, 404);
  });

  app.get('/carts/:cartId/quote', (c) => {
    try {
      return c.json(service.quote(c.req.param('cartId'), c.req.query('discount')));
    } catch (error) {
      if (error instanceof EmptyCartError) return c.json({ error: error.message }, 409);
      if (error instanceof UnknownDiscountError) return c.json({ error: error.message }, 400);
      throw error;
    }
  });

  return app;
}
