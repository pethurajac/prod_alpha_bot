// src/api/mockLiveTransactions.ts
export type Transaction = {
  id: number;
  account: string;
  identity: string;
  name: string;
  status: string;
};

const DUMMY_TRANSACTIONS: Transaction[] = Array.from({ length: 120 }, (_, i) => ({
  id: i + 1,
  account: `user${i + 1}@mail.com`,
  identity: `ID-${1000 + i}`,
  name: `Worker ${i + 1}`,
  status: i % 2 === 0 ? "active" : "inactive",
}));

export async function fetchLiveTransactions(
  page: number,
  limit: number,
  search: string
): Promise<{ data: Transaction[]; totalPages: number }> {
  await new Promise((res) => setTimeout(res, 400)); // Simulate delay

  const searchTerm = search.trim().toLowerCase();

  let filtered = DUMMY_TRANSACTIONS;

  if (searchTerm) {
    filtered = DUMMY_TRANSACTIONS.filter(
      (item) =>
        item.account.toLowerCase().includes(searchTerm) ||
        item.name.toLowerCase().includes(searchTerm) ||
        item.identity.toLowerCase().includes(searchTerm) ||
        item.status.toLowerCase().includes(searchTerm)
    );
  }

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return {
    data: paginated,
    totalPages: Math.max(1, Math.ceil(filtered?.length / limit)),
  };
}
