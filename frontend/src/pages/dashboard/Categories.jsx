import { useState } from "react";
import toast from "react-hot-toast";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../../services/category.service";
import useFetch from "../../hooks/useFetch";
import useListControls from "../../hooks/useListControls";
import SearchFilterBar from "../../components/ui/SearchFilterBar";
import Pagination from "../../components/ui/Pagination";
import EmptyState from "../../components/ui/EmptyState";
import { sortByName } from "../../lib/helpers";
import CategoriesTable from "../../components/categories/CategoriesTable";
import CategoryForm from "../../components/categories/CategoryForm";
import ConfirmModal from "../../components/ui/ConfirmModal";
import BackToDashboard from "../../components/ui/BackToDashboard";
import Modal from "../../components/ui/Modal";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import PageHeader from "../../components/ui/PageHeader";

export default function Categories() {
  const {
    data: categories,
    setData: setCategories,
    loading,
    error,
  } = useFetch(getCategories, {
    key: "categories",
    errorMessage: "Categories couldn't load",
  });

  const list = useListControls(categories, {
    searchFields: (category) => [category.name, category.description],
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [saving, setSaving] = useState(false);

  const [categoryToDelete, setCategoryToDelete] = useState(null);

  function openAddForm() {
    setEditingCategory(null);
    setFormOpen(true);
  }

  function openEditForm(category) {
    setEditingCategory(category);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingCategory(null);
  }

  async function handleSave(data) {
    try {
      setSaving(true);

      if (editingCategory) {
        const res = await updateCategory(editingCategory._id, data);

        setCategories((current) =>
          sortByName(
            current.map((category) =>
              category._id === editingCategory._id ? res.category : category,
            ),
          ),
        );

        toast.success("Category updated successfully!");
      } else {
        const res = await createCategory(data);

        setCategories((current) => sortByName([...current, res.category]));

        toast.success("Category added successfully!");
      }

      closeForm();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save category");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!categoryToDelete) {
      return;
    }

    try {
      await deleteCategory(categoryToDelete._id);

      setCategories((current) =>
        current.filter((category) => category._id !== categoryToDelete._id),
      );

      toast.success("Category deleted successfully!");
      setCategoryToDelete(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete category");
    }
  }

  if (loading) {
    return <Loading text="Loading categories..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="p-6">
      <BackToDashboard />

      <PageHeader
        title="Categories"
        actionText="Add Category"
        onAction={openAddForm}
      />

      <SearchFilterBar
        search={list.search}
        onSearchChange={list.setSearch}
        placeholder="Search by name or description"
        showClear={list.hasActiveControls}
        onClear={list.resetControls}
      />

      {categories.length > 0 && list.totalItems === 0 ? (
        <EmptyState
          title="No matching categories"
          text="Try a different search."
          actionText="Clear search"
          onAction={list.resetControls}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <CategoriesTable
              categories={list.pageItems}
              onEdit={openEditForm}
              onDelete={(category) => setCategoryToDelete(category)}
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

      {formOpen && (
        <Modal
          title={editingCategory ? "Edit Category" : "Add Category"}
          onClose={closeForm}
        >
          <CategoryForm
            key={editingCategory?._id || "new"}
            initialData={editingCategory}
            isEditing={Boolean(editingCategory)}
            onSubmit={handleSave}
            loading={saving}
            onCancel={closeForm}
          />
        </Modal>
      )}

      <ConfirmModal
        isOpen={Boolean(categoryToDelete)}
        title="Delete Category"
        message={`Are you sure you want to delete "${categoryToDelete?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setCategoryToDelete(null)}
        confirmText="Delete"
      />
    </div>
  );
}
