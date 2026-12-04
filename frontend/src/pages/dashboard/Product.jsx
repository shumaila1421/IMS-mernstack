import { useContext, useState } from "react";
import { UserStore } from "../../context/UserContext";
import toast from "react-hot-toast";
import {
  getProducts,
  updateProduct,
  deleteProduct,
} from "../../services/product.service";
import useFetch from "../../hooks/useFetch";
import useListControls from "../../hooks/useListControls";
import SearchFilterBar from "../../components/ui/SearchFilterBar";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import { stockStatus, uniqueOptions } from "../../lib/helpers";
import ProductsTable from "../../components/products/ProductsTable";
import ProductForm from "../../components/products/ProductForm";
import AddProductModal from "../../components/products/AddProductModal";
import ConfirmModal from "../../components/ui/ConfirmModal";
import BackToDashboard from "../../components/ui/BackToDashboard";
import Modal from "../../components/ui/Modal";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import PageHeader from "../../components/ui/PageHeader";

export default function Product() {
  const {
    data: products,
    setData: setProducts,
    loading,
    error,
    refetch,
  } = useFetch(getProducts, {
    key: "products",
    errorMessage: "Products couldn't load",
  });

  const list = useListControls(products, {
    searchFields: (product) => [
      product.name,
      product.sku,
      product.category?.name,
      product.supplier?.name,
    ],
    filterFns: {
      category: (product, value) => product.category?._id === value,
      stock: (product, value) => stockStatus(product.quantity) === value,
    },
  });

  const [showAdd, setShowAdd] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const { canManage } = useContext(UserStore);

  async function handleUpdate(productData) {
    try {
      setSavingEdit(true);

      const res = await updateProduct(editingProduct._id, productData);

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product._id === editingProduct._id ? res.product : product,
        ),
      );

      setEditingProduct(null);
      toast.success("Product updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update product");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    if (!productToDelete) {
      return;
    }

    try {
      await deleteProduct(productToDelete._id);

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product._id !== productToDelete._id,
        ),
      );

      toast.success("Product deleted successfully!");
      setProductToDelete(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete product");
    }
  }

  // Naya product bana to list dobara mangwao (category/supplier ke naam ke liye)
  function handleCreated() {
    setShowAdd(false);
    refetch();
  }

  if (loading) {
    return <Loading text="Loading products..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="p-6">
      <BackToDashboard />

      <PageHeader
        title="Products"
        actionText={canManage ? "Add Product" : null}
        onAction={() => setShowAdd(true)}
      />

      <SearchFilterBar
        search={list.search}
        onSearchChange={list.setSearch}
        placeholder="Search by name, SKU, category or supplier"
        showClear={list.hasActiveControls}
        onClear={list.resetControls}
        filters={[
          {
            name: "category",
            value: list.filters.category,
            onChange: (value) => list.setFilter("category", value),
            allLabel: "All Categories",
            options: uniqueOptions(products.map((p) => p.category)),
          },
          {
            name: "stock",
            value: list.filters.stock,
            onChange: (value) => list.setFilter("stock", value),
            allLabel: "All Stock",
            options: [
              { value: "in", label: "In stock" },
              { value: "low", label: "Low stock" },
              { value: "out", label: "Out of stock" },
            ],
          },
        ]}
      />

      {products.length > 0 && list.totalItems === 0 ? (
        <EmptyState
          title="No matching products"
          text="Try a different search or filter."
          actionText="Clear filters"
          onAction={list.resetControls}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <ProductsTable
              products={list.pageItems}
              canManage={canManage}
              onEdit={(product) => setEditingProduct(product)}
              onDelete={(productId) =>
                setProductToDelete(
                  products.find((product) => product._id === productId),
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
        <AddProductModal
          onClose={() => setShowAdd(false)}
          onCreated={handleCreated}
        />
      )}

      {editingProduct && (
        <Modal title="Edit Product" onClose={() => setEditingProduct(null)}>
          <ProductForm
            key={editingProduct._id}
            initialData={editingProduct}
            isEditing={true}
            onSubmit={handleUpdate}
            loading={savingEdit}
            onCancel={() => setEditingProduct(null)}
          />
        </Modal>
      )}

      <ConfirmModal
        isOpen={Boolean(productToDelete)}
        title="Delete Product"
        message={`Are you sure you want to delete "${productToDelete?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setProductToDelete(null)}
        confirmText="Delete"
      />
    </div>
  );
}
