// Server data: static JSON served like an API. Loaded with React Query only.
export async function fetchDestinations() {
  const res = await fetch(`${import.meta.env.BASE_URL}data/destinations.json`);
  if (!res.ok) throw new Error(`Could not load destinations (HTTP ${res.status})`);
  return res.json();
}
