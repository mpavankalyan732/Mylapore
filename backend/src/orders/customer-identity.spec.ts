import { authoritativeName } from './customer-identity';

describe('customer name consistency', () => {
  it('a signed-in account always wins over the typed name', () => {
    expect(authoritativeName({ typed: 'Test', account: { firstName: 'Bala', lastName: 'Test' }, existing: 'Someone' })).toBe('Bala Test');
  });
  it('handles an account with no last name', () => {
    expect(authoritativeName({ typed: 'x', account: { firstName: 'Bala', lastName: '' } })).toBe('Bala');
  });
  it('a guest\'s entered name is used and replaces the name on file for that number', () => {
    expect(authoritativeName({ typed: 'Different Name', existing: 'Bala Test' })).toBe('Different Name');
  });
  it('a new guest customer uses the typed name, trimmed', () => {
    expect(authoritativeName({ typed: '  Asha  ', existing: null })).toBe('Asha');
  });
  it('with nothing entered the name on file is kept', () => {
    expect(authoritativeName({ typed: '   ', existing: 'Bala Test' })).toBe('Bala Test');
  });
});
