import { LOW_STOCK_LIMIT } from "./constants";

// Name ke hisab se A-Z sort (Categories aur Suppliers dono use karte hain)
export function sortByName(list) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name));
}

// Stock ki halat: "out" (0), "low" (LOW_STOCK_LIMIT tak) ya "in" (theek-thaak)
export function stockStatus(quantity) {
  if (quantity === 0) return "out";
  if (quantity <= LOW_STOCK_LIMIT) return "low";
  return "in";
}

// Aise objects ki list ({ _id, name }) se dropdown ke options banao, duplicate
// hata kar aur A-Z sort karke. Jaise products se unki categories.
export function uniqueOptions(items) {
  const seen = new Map();

  items.forEach((item) => {
    if (item?._id) {
      seen.set(item._id, item.name);
    }
  });

  return [...seen.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}
