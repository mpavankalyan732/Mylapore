import { authoritativeName } from './customer-identity';

describe('customer name consistency', () => {
  it('a signed-in account always wins over the typed name', () => {
    expect(authoritativeName({ typed: 'Test', account: { firstName: 'Bala', lastName: 'Test' }, existing: 'Someone' })).toBe('Bala Test');
  });
  it('handles an account with no last name', () => {
    expect(authoritativeName({ typed: 'x', account: { firstName: 'Bala', lastName: '' } })).toBe('Bala');
  });
  it('a guest never renames an existing customer', () => {
    expect(authoritativeName({ typed: 'Different Name', existing: 'Bala Test' })).toBe('Bala Test');
  });
  it('a new guest customer uses the typed name, trimmed', () => {
    expect(authoritativeName({ typed: '  Asha  ', existing: null })).toBe('Asha');
  });
  it('an existing customer with a blank name takes the typed one', () => {
    expect(authoritativeName({ typed: 'Asha', existing: '   ' })).toBe('Asha');
  });
});
