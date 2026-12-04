import { useState } from "react";
import toast from "react-hot-toast";
import { createInvoice } from "../../services/invoice.service";
import InvoiceForm from "./InvoiceForm";
import Modal from "../ui/Modal";

export default function AddInvoiceModal({ onClose, onCreated }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(invoiceData) {
    try {
      setLoading(true);

      await createInvoice(invoiceData);

      toast.success("Invoice created successfully!");
      onCreated();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create invoice");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Create Invoice" onClose={onClose} size="lg">
      <InvoiceForm
        onSubmit={handleSubmit}
        loading={loading}
        onCancel={onClose}
      />
    </Modal>
  );
}
