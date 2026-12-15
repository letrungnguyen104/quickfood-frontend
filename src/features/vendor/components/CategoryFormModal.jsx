import { useState } from "react";
import FormErrors from "../../../components/FormErrors";
import useApiFormErrors from "../../../hooks/useApiFormErrors";
import Modal from "../../../components/Modal";
import InputField from "../../../components/InputField";
import TextAreaField from "../../../components/TextAreaField";
import Button from "../../../components/Button";
import { menuService } from "../../../services/menuService";
import { Toast } from "../../../utils/toast";

export default function CategoryFormModal({ onClose, initialData, restaurantId, onSuccess }) {
  const formErrors = useApiFormErrors();
  const [formData, setFormData] = useState(() => ({
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
  }));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditMode = !!initialData;

  const handleChange = (e) => {
    formErrors.clear(e.target.name);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    formErrors.reset();

    setIsSubmitting(true);
    try {
      if (isEditMode) {
        await menuService.updateCategory(initialData.id, { 
          name: formData.name,
          description: formData.description
        });
        Toast.success("Category updated successfully!");
      } else {
        await menuService.createCategory({
          restaurantId: restaurantId,
          name: formData.name,
          description: formData.description,
          sortOrder: 0
        });
        Toast.success("Category created successfully!");
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      formErrors.showError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={isEditMode ? "Edit Category" : "Add New Category"} maxWidth="max-w-sm">
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <FormErrors errors={formErrors.errors} inlineFields={["name","description"]} />
        <InputField 
          label="Category Name" 
          name="name" 
          error={formErrors.forField("name")}
          value={formData.name} 
          onChange={handleChange} 
          required 
          placeholder="e.g. Main Course, Drinks" 
        />
        
        <TextAreaField 
          label="Description (Optional)" 
          name="description" 
          error={formErrors.forField("description")}
          value={formData.description} 
          onChange={handleChange} 
          placeholder="Briefly describe this category" 
          rows={2}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{isEditMode ? "Save Changes" : "Create Category"}</Button>
        </div>
      </form>
    </Modal>
  );
}
