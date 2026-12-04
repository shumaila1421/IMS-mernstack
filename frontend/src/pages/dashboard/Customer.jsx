import { useContext, useState } from "react";
import { UserStore } from "../../context/UserContext";
import toast from "react-hot-toast";
import {
  getCustomers,
  updateCustomer,
  deleteCustomer,
} from "../../services/customer.service";
import useFetch from "../../hooks/useFetch";
import useListControls from "../../hooks/useListControls";
import SearchFilterBar from "../../components/ui/SearchFilterBar";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import CustomersTable from "../../components/customers/CustomersTable";
import CustomerForm from "../../components/customers/CustomerForm";
import AddCustomerModal from "../../components/customers/AddCustomerModal";
import ConfirmModal from "../../components/ui/ConfirmModal";
import BackToDashboard from "../../components/ui/BackToDashboard";
import Modal from "../../components/ui/Modal";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import PageHeader from "../../components/ui/PageHeader";

export default function Customer() {
  const {
    data: customers,
    setData: setCustomers,
    loading,
    error,
    refetch,
  } = useFetch(getCustomers, {
    key: "customers",
    errorMessage: "Customers couldn't load",
  });

  const list = useListControls(customers, {
    searchFields: (customer) => [
      customer.name,
      customer.email,
      customer.phone,
      customer.address,
    ],
  });

  const [showAdd, setShowAdd] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);

  const { canManage } = useContext(UserStore);

  async function handleUpdate(customerData) {
    try {
      setSavingEdit(true);

      const res = await updateCustomer(editingCustomer._id, customerData);

      setCustomers((currentCustomers) =>
        currentCustomers.map((customer) =>
          customer._id === editingCustomer._id ? res.customer : customer,
        ),
      );

      setEditingCustomer(null);
      toast.success("Customer updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update customer");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    if (!customerToDelete) {
      return;
    }

    try {
      await deleteCustomer(customerToDelete._id);

      setCustomers((currentCustomers) =>
        currentCustomers.filter(
          (customer) => customer._id !== customerToDelete._id,
        ),
      );

      toast.success("Customer deleted successfully!");
      setCustomerToDelete(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete customer");
    }
  }

  function handleCreated() {
    setShowAdd(false);
    refetch();
  }

  if (loading) {
    return <Loading text="Loading customers..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="p-6">
      <BackToDashboard />

      <PageHeader
        title="Customers"
        actionText="Add Customer"
        onAction={() => setShowAdd(true)}
      />

      <SearchFilterBar
        search={list.search}
        onSearchChange={list.setSearch}
        placeholder="Search by name, email, phone or address"
        showClear={list.hasActiveControls}
        onClear={list.resetControls}
      />

      {customers.length > 0 && list.totalItems === 0 ? (
        <EmptyState
          title="No matching customers"
          text="Try a different search."
          actionText="Clear search"
          onAction={list.resetControls}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <CustomersTable
              customers={list.pageItems}
              canManage={canManage}
              onEdit={(customer) => setEditingCustomer(customer)}
              onDelete={(customerId) =>
                setCustomerToDelete(
                  customers.find((customer) => customer._id === customerId),
                )
              }
            />
          </div>

          <Pagination
            page={list.page}
            pageSize={list.pageSize}
            totalItems={list.totalItems}
            onPageChange={list.setPage}
          />
        </>
      )}

      {showAdd && (
        <AddCustomerModal
          onClose={() => setShowAdd(false)}
          onCreated={handleCreated}
        />
      )}

      {editingCustomer && (
        <Modal title="Edit Customer" onClose={() => setEditingCustomer(null)}>
          <CustomerForm
            key={editingCustomer._id}
            initialData={editingCustomer}
            isEditing={true}
            onSubmit={handleUpdate}
            loading={savingEdit}
            onCancel={() => setEditingCustomer(null)}
          />
        </Modal>
      )}

      <ConfirmModal
        isOpen={Boolean(customerToDelete)}
        title="Delete Customer"
        message={`Are you sure you want to delete "${customerToDelete?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setCustomerToDelete(null)}
        confirmText="Delete"
      />
    </div>
  );
}
