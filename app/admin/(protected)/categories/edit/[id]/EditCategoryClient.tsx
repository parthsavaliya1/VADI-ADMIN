"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, X, Loader2, Save } from "lucide-react";
import Link from "next/link";
import API from "@/lib/api";
import { uploadImageToSupabase } from "@/lib/upload";

export default function EditCategoryClient({
  categoryId,
}: {
  categoryId: string;
}) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    image: "",
    sortOrder: 0,
    showOnHome: true,
    isActive: true,
    comingSoon: false,
  });

  /* ================= FETCH CATEGORY ================= */

  const fetchCategory = async () => {
    try {
      setFetching(true);
      const { data } = await API.get(`/api/admin/categories/${categoryId}`);

      if (data.success && data.data) {
        const category = data.data;

        setFormData({
          name: category.name || "",
          image: category.image || "",
          sortOrder: category.sortOrder || 0,
          showOnHome: category.showOnHome ?? true,
          isActive: category.isActive ?? true,
          comingSoon: category.comingSoon ?? false,
        });
      }
    } catch (error) {
      console.error("Fetch category error:", error);
      alert("Failed to load category");
      router.push("/admin/categories");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (categoryId) fetchCategory();
  }, [categoryId]);

  /* ================= HANDLERS ================= */

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      const url = await uploadImageToSupabase(file, "category");
      if (url) {
        setFormData((prev) => ({
          ...prev,
          image: url,
        }));
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await API.put(`/api/admin/categories/${categoryId}`, {
        ...formData,
        sortOrder: Number(formData.sortOrder),
      });

      if (data.success) {
        router.push("/admin/categories");
      } else {
        alert(data.message || "Failed to update category");
      }
    } catch (error: any) {
      console.error("Update error:", error);
      alert(error.response?.data?.message || "Failed to update category");
    } finally {
      setLoading(false);
    }
  };

  /* ================= LOADING SCREEN ================= */

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="min-w-0 w-full">
      <div className="mx-auto w-full min-w-0 max-w-4xl py-2 sm:py-4">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Categories
          </Link>

          <h1 className="text-2xl font-bold sm:text-3xl">Edit Category</h1>
          <p className="text-muted-foreground mt-1">
            Update category information
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-card rounded-xl shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-6">Basic Information</h2>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border bg-background 
                             focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Sort Order
                </label>
                <input
                  type="number"
                  name="sortOrder"
                  value={formData.sortOrder}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-3 rounded-lg border bg-background 
                             focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
                />
              </div>
            </div>
          </div>

          {/* Image Section */}
          <div className="bg-card rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">Category Image</h2>

            {formData.image ? (
              <div className="relative group">
                <img
                  src={formData.image}
                  alt="Category"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      image: "",
                    }))
                  }
                  className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full 
                             opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label
                className="flex flex-col items-center justify-center w-full h-64 
                           border-2 border-dashed rounded-lg cursor-pointer 
                           bg-muted/20 hover:bg-muted/40 transition"
              >
                <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  Click to upload category image
                </p>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            )}

            {uploading && (
              <div className="mt-4 flex items-center gap-2 text-blue-600 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading image...
              </div>
            )}
          </div>

          {/* Status Section */}
          <div className="bg-card rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">Category Status</h2>

            <div className="space-y-4">
              <label className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 rounded"
                />
                <div>
                  <div className="font-medium text-sm">Active</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  name="comingSoon"
                  checked={formData.comingSoon}
                  onChange={handleChange}
                  className="w-4 h-4 rounded"
                />
                <div>
                  <div className="font-medium text-sm">Coming soon</div>
                  <div className="text-xs text-muted-foreground">Show a coming soon message when customers select this category</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  name="showOnHome"
                  checked={formData.showOnHome}
                  onChange={handleChange}
                  className="w-4 h-4 rounded"
                />
                <div>
                  <div className="font-medium text-sm">Show on Home Page</div>
                </div>
              </label>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/admin/categories"
              className="inline-flex w-full items-center justify-center rounded-lg border px-6 py-3 font-medium transition hover:bg-muted sm:w-auto"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading || uploading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-3 font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50 sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  Update Category
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
