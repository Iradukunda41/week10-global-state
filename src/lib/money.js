export const USD_RATE = 1300; // demo rate: 1 USD = 1,300 RWF

export function formatMoney(amountRwf, currency) {
  if (currency === "USD") return `$${(amountRwf / USD_RATE).toFixed(2)}`;
  return `${Math.round(amountRwf).toLocaleString("en-US")} RWF`;
}
