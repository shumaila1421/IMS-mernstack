import { useState } from "react";
import toast from "react-hot-toast";
import { createCustomer } from "../../services/customer.service";
import CustomerForm from "./CustomerForm";
import Modal from "../ui/Modal";

export default function AddCustomerModal({ onClose, onCreated }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(customer) {
    try {
      setLoading(true);

      await createCustomer(customer);

      toast.success("Customer added successfully!");
      onCreated();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add customer");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Add Customer" onClose={onClose}>
      <CustomerForm
        onSubmit={handleSubmit}
        loading={loading}
        onCancel={onClose}
      />
    </Modal>
  );
}
