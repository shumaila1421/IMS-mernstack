import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { UserStore } from "../../context/UserContext";
import {
  getInvoices,
  updateInvoiceStatus,
} from "../../services/invoice.service";
import useFetch from "../../hooks/useFetch";
import useListControls from "../../hooks/useListControls";
import SearchFilterBar from "../../components/ui/SearchFilterBar";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import { INVOICE_STATUS } from "../../lib/constants";
import InvoiceTable from "../../components/invoices/InvoiceTable";
import InvoiceViewModal from "../../components/invoices/InvoiceViewModal";
import AddInvoiceModal from "../../components/invoices/AddInvoiceModal";
import BackToDashboard from "../../components/ui/BackToDashboard";
import ConfirmModal from "../../components/ui/ConfirmModal";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import PageHeader from "../../components/ui/PageHeader";

export default function Invoice() {
  const {
    data: invoices,
    setData: setInvoices,
    loading,
    error,
    refetch,
  } = useFetch(getInvoices, {
    key: "invoices",
    errorMessage: "Invoices couldn't load",
  });

  const list = useListControls(invoices, {
    searchFields: (invoice) => [
      invoice.invoiceNumber,
      invoice.customer?.name || invoice.customerName,
      invoice.createdBy?.name,
    ],
    filterFns: {
      status: (invoice, value) => invoice.status === value,
    },
  });

  const [showAdd, setShowAdd] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceToCancel, setInvoiceToCancel] = useState(null);
  const [updating, setUpdating] = useState(false);

  const { canManage } = useContext(UserStore);

  async function changeStatus(invoice, status) {
    try {
      setUpdating(true);

      const res = await updateInvoiceStatus(invoice._id, status);

      setInvoices((current) =>
        current.map((item) =>
          item._id === res.invoice._id ? res.invoice : item,
        ),
      );
      setSelectedInvoice(res.invoice);

      toast.success(
        status === INVOICE_STATUS.PAID
          ? "Invoice marked as paid!"
          : "Invoice cancelled. Stock has been returned.",
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update invoice");
    } finally {
      setUpdating(false);
    }
  }

  async function handleConfirmCancel() {
    const invoice = invoiceToCancel;
    setInvoiceToCancel(null);

    if (invoice) {
      await changeStatus(invoice, INVOICE_STATUS.CANCELLED);
    }
  }

  // Naya invoice bana to list dobara mangwao (customer/items populate ke saath)
  function handleCreated() {
    setShowAdd(false);
    refetch();
  }

  if (loading) {
    return <Loading text="Loading invoices..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="p-6">
      <BackToDashboard />

      <PageHeader
        title="Invoices"
        actionText="Add Invoice"
        onAction={() => setShowAdd(true)}
      />

      <SearchFilterBar
        search={list.search}
        onSearchChange={list.setSearch}
        placeholder="Search by invoice number, customer or creator"
        showClear={list.hasActiveControls}
        onClear={list.resetControls}
        filters={[
          {
            name: "status",
            value: list.filters.status,
            onChange: (value) => list.setFilter("status", value),
            allLabel: "All Status",
            options: Object.values(INVOICE_STATUS).map((status) => ({
              value: status,
              label: status,
            })),
          },
        ]}
      />

      {invoices.length > 0 && list.totalItems === 0 ? (
        <EmptyState
          title="No matching invoices"
          text="Try a different search or status."
          actionText="Clear filters"
          onAction={list.resetControls}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <InvoiceTable
              invoices={list.pageItems}
              showCreatedBy={canManage}
              onView={(invoice) => setSelectedInvoice(invoice)}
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
        <AddInvoiceModal
          onClose={() => setShowAdd(false)}
          onCreated={handleCreated}
        />
      )}

      {selectedInvoice && (
        <InvoiceViewModal
          invoice={selectedInvoice}
          canManage={canManage}
          updating={updating}
          onClose={() => setSelectedInvoice(null)}
          onMarkPaid={() => changeStatus(selectedInvoice, INVOICE_STATUS.PAID)}
          onCancelInvoice={() => setInvoiceToCancel(selectedInvoice)}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(invoiceToCancel)}
        title="Cancel Invoice"
        message={`Cancel invoice ${invoiceToCancel?.invoiceNumber}? The stock of all its products will be returned. This cannot be undone.`}
        onConfirm={handleConfirmCancel}
        onCancel={() => setInvoiceToCancel(null)}
        confirmText="Cancel Invoice"
      />
    </div>
  );
}
