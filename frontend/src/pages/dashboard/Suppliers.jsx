import { useState } from "react";
import toast from "react-hot-toast";
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../../services/supplier.service";
import useFetch from "../../hooks/useFetch";
import { sortByName } from "../../lib/helpers";
import SuppliersTable from "../../components/suppliers/SupplierTable";
import SupplierForm from "../../components/suppliers/SupplierForm";
import ConfirmModal from "../../components/ui/ConfirmModal";
import BackToDashboard from "../../components/ui/BackToDashboard";
import Modal from "../../components/ui/Modal";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import PageHeader from "../../components/ui/PageHeader";

export default function Suppliers() {
  const {
    data: suppliers,
    setData: setSuppliers,
    loading,
    error,
  } = useFetch(getSuppliers, {
    key: "suppliers",
    errorMessage: "Suppliers couldn't load",
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [saving, setSaving] = useState(false);

  const [supplierToDelete, setSupplierToDelete] = useState(null);

  function openAddForm() {
    setEditingSupplier(null);
    setFormOpen(true);
  }

  function openEditForm(supplier) {
    setEditingSupplier(supplier);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingSupplier(null);
  }

  async function handleSave(data) {
    try {
      setSaving(true);

      if (editingSupplier) {
        const res = await updateSupplier(editingSupplier._id, data);

        setSuppliers((current) =>
          sortByName(
            current.map((supplier) =>
              supplier._id === editingSupplier._id ? res.supplier : supplier,
            ),
          ),
        );

        toast.success("Supplier updated successfully!");
      } else {
        const res = await createSupplier(data);

        setSuppliers((current) => sortByName([...current, res.supplier]));

        toast.success("Supplier added successfully!");
      }

      closeForm();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save supplier");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!supplierToDelete) {
      return;
    }

    try {
      await deleteSupplier(supplierToDelete._id);

      setSuppliers((current) =>
        current.filter((supplier) => supplier._id !== supplierToDelete._id),
      );

      toast.success("Supplier deleted successfully!");
      setSupplierToDelete(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete supplier");
    }
  }

  if (loading) {
    return <Loading text="Loading suppliers..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="p-6">
      <BackToDashboard />

      <PageHeader
        title="Suppliers"
        actionText="Add Supplier"
        onAction={openAddForm}
      />

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <SuppliersTable
          suppliers={suppliers}
          onEdit={openEditForm}
          onDelete={(supplier) => setSupplierToDelete(supplier)}
        />
      </div>

      {formOpen && (
        <Modal
          title={editingSupplier ? "Edit Supplier" : "Add Supplier"}
          onClose={closeForm}
        >
          <SupplierForm
            key={editingSupplier?._id || "new"}
            initialData={editingSupplier}
            isEditing={Boolean(editingSupplier)}
            onSubmit={handleSave}
            loading={saving}
            onCancel={closeForm}
          />
        </Modal>
      )}

      <ConfirmModal
        isOpen={Boolean(supplierToDelete)}
        title="Delete Supplier"
        message={`Are you sure you want to delete "${supplierToDelete?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setSupplierToDelete(null)}
        confirmText="Delete"
      />
    </div>
  );
}
