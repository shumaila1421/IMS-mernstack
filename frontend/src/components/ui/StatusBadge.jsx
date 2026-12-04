import { INVOICE_STATUS_STYLES } from "../../lib/constants";

// Invoice ka status (Paid / Pending / Cancelled) ka rangeen badge.
// Pehle ye same code 3 files mein tha.
export default function StatusBadge({ status }) {
  const style = INVOICE_STATUS_STYLES[status] || INVOICE_STATUS_STYLES.Pending;

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${style}`}>
      {status}
    </span>
  );
}
