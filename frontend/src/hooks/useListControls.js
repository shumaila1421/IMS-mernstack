import { useState } from "react";
import { PAGE_SIZE } from "../lib/constants";

// List pages ke teen kaam ek hi hook mein: search, filter aur pagination.
// (Job Tracker ke useApplicationFilter ka bara bhai.)
//
// Istemal:
//   const list = useListControls(products, {
//     searchFields: (p) => [p.name, p.sku],          // in mein search hoga
//     filterFns: {                                   // dropdown filters
//       category: (p, value) => p.category?._id === value,
//     },
//   });
//
//   list.pageItems  -> sirf current page ki rows (table ko ye do)
//   list.search / list.setSearch                     -> search box
//   list.filters.category / list.setFilter("category", id)  -> dropdown
//   list.page / list.setPage / list.totalItems / list.pageSize -> Pagination
//
// Filter ki value "all" ho to us filter ko ignore kiya jata hai.
export default function useListControls(
  items,
  { searchFields, filterFns = {}, pageSize = PAGE_SIZE } = {},
) {
  const filterNames = Object.keys(filterFns);

  const [search, setSearchValue] = useState("");
  const [filters, setFilters] = useState(() =>
    Object.fromEntries(filterNames.map((name) => [name, "all"])),
  );
  const [page, setPage] = useState(1);

  const text = search.trim().toLowerCase();

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !searchFields ||
      text === "" ||
      searchFields(item).join(" ").toLowerCase().includes(text);

    const matchesFilters = filterNames.every(
      (name) => filters[name] === "all" || filterFns[name](item, filters[name]),
    );

    return matchesSearch && matchesFilters;
  });

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));

  // Aakhri page ki aakhri row delete ho jaye to page khud peeche aa jaye,
  // khali page na dikhe.
  const currentPage = Math.min(page, totalPages);

  const start = (currentPage - 1) * pageSize;
  const pageItems = filteredItems.slice(start, start + pageSize);

  // Search ya filter badalne par hamesha pehle page par wapas jao
  function setSearch(value) {
    setSearchValue(value);
    setPage(1);
  }

  function setFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }

  function resetControls() {
    setSearchValue("");
    setFilters(Object.fromEntries(filterNames.map((name) => [name, "all"])));
    setPage(1);
  }

  const hasActiveControls =
    text !== "" || filterNames.some((name) => filters[name] !== "all");

  return {
    search,
    setSearch,
    filters,
    setFilter,
    resetControls,
    hasActiveControls,
    page: currentPage,
    setPage,
    totalPages,
    pageSize,
    totalItems: filteredItems.length,
    pageItems,
  };
}
