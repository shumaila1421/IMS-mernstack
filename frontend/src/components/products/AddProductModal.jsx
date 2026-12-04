import { useState } from "react";
import toast from "react-hot-toast";
import { createProduct } from "../../services/product.service";
import ProductForm from "./ProductForm";
import Modal from "../ui/Modal";

// Ab ye alag route nahi, Product page ke andar khulne wala modal hai.
// onClose  -> modal band karo
// onCreated -> product ban gaya, page list dobara le aaye
export default function AddProductModal({ onClose, onCreated }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(product) {
    try {
      setLoading(true);

      await createProduct(product);

      toast.success("Product added successfully!");
      onCreated();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add product");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Add Product" onClose={onClose}>
      <ProductForm
        onSubmit={handleSubmit}
        loading={loading}
        onCancel={onClose}
      />
    </Modal>
  );
}
