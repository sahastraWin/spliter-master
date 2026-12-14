const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** "$1,234.50" — the sign is dropped; pair it with a label or colour. */
export const formatMoney = (value = 0) => currency.format(Math.abs(value));

/** "+$12.00", "−$12.00" or "$0.00". */
export const formatSigned = (value = 0) => {
  if (Math.abs(value) < 0.005) return formatMoney(0);
  return `${value > 0 ? "+" : "−"}${formatMoney(value)}`;
};

/** Text colour for a balance: positive means money is coming to you. */
export const balanceTone = (value = 0) => {
  if (Math.abs(value) < 0.005) return "text-muted-foreground";
  return value > 0 ? "text-positive" : "text-negative";
};
