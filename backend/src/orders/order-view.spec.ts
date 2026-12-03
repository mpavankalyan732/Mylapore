import { OrdersService } from './orders.service';

// view() is a pure mapping, so it can be exercised without a database.
const view = (o: unknown) => (OrdersService.prototype as unknown as { view(o: unknown): Record<string, unknown> }).view.call({}, o);

const order = {
  orderNumber: 'VR1', status: 'PENDING_PAYMENT', paymentStatus: 'PENDING', paymentMethod: 'ONLINE', fulfilment: 'TAKEAWAY',
  subtotalPaise: 18000, taxPaise: 900, deliveryFeePaise: 3000, totalPaise: 21900, createdAt: new Date('2026-12-03T02:00:00Z'),
  customerId: 'cust-1', customer: { name: 'Bala Test' }, statusEvents: [],
  items: [{ menuItemId: 'item-1', nameSnapshot: 'Masala Dosa', quantity: 2, unitPricePaise: 9000, lineTotalPaise: 18000 }],
};

describe('order view (public order response)', () => {
  it('carries the stable customer id and the customer name we hold', () => {
    const v = view(order);
    expect(v.customerId).toBe('cust-1');
    expect(v.customerName).toBe('Bala Test');
  });
  it('gives rupee amounts next to the paise ones', () => {
    const v = view(order);
    expect(v).toMatchObject({ subtotal: 180, tax: 9, deliveryFee: 30, total: 219, currency: 'INR', totalPaise: 21900 });
  });
  it('gives each item its id and rupee prices, keeping the paise fields', () => {
    const [i] = view(order).items as Record<string, unknown>[];
    expect(i).toMatchObject({ menuItemId: 'item-1', name: 'Masala Dosa', unitPrice: 90, lineTotal: 180, unitPricePaise: 9000, lineTotalPaise: 18000 });
  });
  it('tolerates a missing customer', () => {
    expect(view({ ...order, customer: undefined }).customerName).toBeNull();
  });
});
