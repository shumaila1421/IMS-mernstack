// Name ke hisab se A-Z sort (Categories aur Suppliers dono use karte hain)
export function sortByName(list) {
  return [...list].sort((a, b) => a.name.localeCompare(b.name));
}
