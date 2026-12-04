import { Printer } from "lucide-react";
import InvoicePrint from "./InvoicePrint";
import Modal from "../ui/Modal";
import StatusBadge from "../ui/StatusBadge";
import { formatCurrency, formatDate } from "../../lib/formatters";
import { INVOICE_STATUS } from "../../lib/constants";

export default function InvoiceViewModal({
  invoice,
  onClose,
  canManage,
  updating,
  onMarkPaid,
  onCancelInvoice,
}) {
  if (!invoice) return null;

  const customerName = invoice.customer?.name || invoice.customerName || "N/A";

  return (
    <>
      <Modal title="Invoice Details" onClose={onClose} size="lg">
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Invoice Number</p>
            <p className="font-medium">{invoice.invoiceNumber}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Customer</p>
            <p className="font-medium">{customerName}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p>{invoice.customer?.email || "N/A"}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Phone</p>
            <p>{invoice.customer?.phone || "N/A"}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Date</p>
            <p>{formatDate(invoice.createdAt)}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Status</p>
            <StatusBadge status={invoice.status} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Created By</p>
            <p>{invoice.createdBy?.name || "-"}</p>
          </div>
        </div>

        <h3 className="mb-3 text-lg font-semibold">Invoice Items</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="px-3 py-3">Product</th>
                <th className="px-3 py-3">Quantity</th>
                <th className="px-3 py-3">Price</th>
                <th className="px-3 py-3">Total</th>
              </tr>
            </thead>

            <tbody>
              {invoice.items?.map((item, index) => (
                <tr key={item._id || index} className="border-t">
                  <td className="px-3 py-3">
                    {item.product?.name || item.name || "N/A"}
                  </td>
                  <td className="px-3 py-3">{item.quantity}</td>
                  <td className="px-3 py-3">{formatCurrency(item.price)}</td>
                  <td className="px-3 py-3">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex justify-end border-t pt-4">
          <p className="text-lg font-bold">
            Grand Total: {formatCurrency(invoice.grandTotal)}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100"
          >
            <Printer size={18} />
            Print
          </button>

          <div className="flex flex-wrap gap-3">
            {canManage && invoice.status !== INVOICE_STATUS.CANCELLED && (
              <button
                type="button"
                disabled={updating}
                onClick={onCancelInvoice}
                className="rounded-lg border border-red-300 px-4 py-2 text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                Cancel Invoice
              </button>
            )}

            {canManage && invoice.status === INVOICE_STATUS.PENDING && (
              <button
                type="button"
                disabled={updating}
                onClick={onMarkPaid}
                className="rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800 disabled:opacity-60"
              >
                {updating ? "Updating..." : "Mark as Paid"}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-5 py-2 text-gray-700 hover:bg-gray-100"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      <InvoicePrint invoice={invoice} />
    </>
  );
}
