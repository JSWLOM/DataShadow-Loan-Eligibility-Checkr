// Counts every request made to the server, so the UI can show that sliding the what-if control makes none.
let requestCount = 0;
export const getRequestCount = () => requestCount;

export async function checkEligibility(payload) {
  requestCount += 1;
  const res = await fetch('/api/eligibility', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.detail?.message ?? `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}