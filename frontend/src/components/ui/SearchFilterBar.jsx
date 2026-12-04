import { Search } from "lucide-react";

// Search box + (optional) dropdown filters + Clear button.
//
// filters = [
//   {
//     name: "category",
//     value: list.filters.category,
//     onChange: (value) => list.setFilter("category", value),
//     allLabel: "All Categories",
//     options: [{ value: "id1", label: "Tech" }],
//   },
// ]
export default function SearchFilterBar({
  search,
  onSearchChange,
  placeholder = "Search...",
  filters = [],
  showClear = false,
  onClear,
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search"
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none placeholder:text-gray-400 focus:border-green-700"
        />
      </div>

      {filters.map((filter) => (
        <select
          key={filter.name}
          value={filter.value}
          onChange={(e) => filter.onChange(e.target.value)}
          aria-label={filter.allLabel}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm capitalize outline-none focus:border-green-700 sm:w-48"
        >
          <option value="all">{filter.allLabel}</option>
          {filter.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ))}

      {showClear && (
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-100"
        >
          Clear
        </button>
      )}
    </div>
  );
}
