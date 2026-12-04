import { Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "../../lib/formatters";
import { stockStatus } from "../../lib/helpers";

const STOCK_BADGES = {
  out: { text: "Out of stock", style: "bg-red-100 text-red-700" },
  low: { text: "Low", style: "bg-amber-100 text-amber-700" },
};

export default function ProductsTable({
  products,
  onEdit,
  onDelete,
  canManage,
}) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="bg-gray-100 text-gray-600">
        <tr>
          <th className="px-6 py-4 font-medium">Product Name</th>
          <th className="px-6 py-4 font-medium">SKU</th>
          <th className="px-6 py-4 font-medium">Category</th>
          <th className="px-6 py-4 font-medium">Supplier</th>
          <th className="px-6 py-4 font-medium">Price</th>
          <th className="px-6 py-4 font-medium">Quantity</th>
          {canManage && <th className="px-6 py-4 font-medium">Actions</th>}
        </tr>
      </thead>

      <tbody>
        {products.length === 0 ? (
          <tr>
            <td
              colSpan={canManage ? 7 : 6}
              className="px-6 py-6 text-center text-gray-500"
            >
              No products available.
            </td>
          </tr>
        ) : (
          products.map((product) => (
            <tr
              key={product._id}
              className="border-t border-gray-200 hover:bg-gray-50"
            >
              <td className="px-6 py-4 font-medium text-gray-800">
                {product.name}
              </td>

              <td className="px-6 py-4 text-gray-600">{product.sku}</td>

              <td className="px-6 py-4 text-gray-600">
                {product.category?.name || "-"}
              </td>

              <td className="px-6 py-4 text-gray-600">
                {product.supplier?.name || "-"}
              </td>

              <td className="px-6 py-4">{formatCurrency(product.price)}</td>

              <td className="px-6 py-4">
                {product.quantity}
                {STOCK_BADGES[stockStatus(product.quantity)] && (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-xs font-medium ${STOCK_BADGES[stockStatus(product.quantity)].style}`}
                  >
                    {STOCK_BADGES[stockStatus(product.quantity)].text}
                  </span>
                )}
              </td>
              {canManage && (
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      title="Edit product"
                      onClick={() => onEdit(product)}
                      className="text-gray-800 hover:text-blue-900"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      type="button"
                      title="Delete product"
                      onClick={() => onDelete(product._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
