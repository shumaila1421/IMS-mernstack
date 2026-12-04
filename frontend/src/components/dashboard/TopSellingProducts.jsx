import { formatCurrency } from "../../lib/formatters";

export default function TopSellingProducts({ products }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-lg font-bold text-slate-900">
          Top Selling Products
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Best sellers in the last 30 days.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">
          No sales in the last 30 days.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-3 font-medium">Product</th>
                <th className="px-6 py-3 font-medium">Units Sold</th>
                <th className="px-6 py-3 font-medium">Revenue</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                    {product.name}
                    <span className="ml-2 text-xs text-slate-400">
                      {product.sku}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                    {product.unitsSold}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                    {formatCurrency(product.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
