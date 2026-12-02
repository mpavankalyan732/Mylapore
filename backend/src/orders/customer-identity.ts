/**
 * Which name is the customer's name?
 *
 * 1. A signed-in account is authoritative: its first and last name win over whatever was typed in the order form
 *    (so "Bala Test" on the account never becomes "Test" on the order).
 * 2. Otherwise a customer who already exists (same mobile number) keeps the name we already have. A guest typing a
 *    different name for the same number must not rewrite that customer's identity.
 * 3. Otherwise (a new customer) the typed name is used.
 */
export function authoritativeName(input: { typed: string; account?: { firstName: string; lastName: string } | null; existing?: string | null }): string {
  const account = input.account ? `${input.account.firstName} ${input.account.lastName}`.trim() : '';
  if (account) return account;
  const existing = (input.existing ?? '').trim();
  if (existing) return existing;
  return input.typed.trim();
}
