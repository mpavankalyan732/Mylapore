/**
 * Which name is the customer's name for an order?
 *
 * 1. A signed-in account is authoritative: its first and last name win over whatever was typed in the order form
 *    (so "Bala Test" on the account never becomes "Test" on the order).
 * 2. Otherwise the name entered for THIS order is used, and the customer record follows it. This is what a guest typed in the
 *    ordering card or form, so the website, the API and Salesforce all show the same name for the order.
 * 3. If nothing was entered, the name we already hold for that customer is kept.
 */
export function authoritativeName(input: { typed: string; account?: { firstName: string; lastName: string } | null; existing?: string | null }): string {
  const account = input.account ? `${input.account.firstName} ${input.account.lastName}`.trim() : '';
  if (account) return account;
  const typed = (input.typed ?? '').trim();
  if (typed) return typed;
  return (input.existing ?? '').trim();
}
