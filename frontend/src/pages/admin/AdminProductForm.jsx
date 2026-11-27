import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { FaTrash, FaPlus } from "react-icons/fa";
import api from "../../api/axios";
import Loader from "../../components/Loader";

const emptyForm = {
  title: "",
  brand: "",
  description: "",
  category: "",
  subCategory: "",
  price: "",
  mrp: "",
  stock: "",
  isFeatured: false,
  isActive: true,
  images: [""],
  bulletPoints: [""],
  specifications: [{ key: "", value: "" }],
};

const AdminProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data.product;
        setForm({
          title: p.title || "",
          brand: p.brand || "",
          description: p.description || "",
          category: p.category || "",
          subCategory: p.subCategory || "",
          price: p.price ?? "",
          mrp: p.mrp ?? "",
          stock: p.stock ?? "",
          isFeatured: p.isFeatured || false,
          isActive: p.isActive !== false,
          images: p.images?.length ? p.images : [""],
          bulletPoints: p.bulletPoints?.length ? p.bulletPoints : [""],
          specifications: p.specifications?.length ? p.specifications : [{ key: "", value: "" }],
        });
      })
      .catch(() => toast.error("Could not load product"))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const setField = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const setListItem = (field, index, value) => {
    setForm((f) => {
      const list = [...f[field]];
      list[index] = value;
      return { ...f, [field]: list };
    });
  };
  const addListItem = (field, blank = "") => setForm((f) => ({ ...f, [field]: [...f[field], blank] }));
  const removeListItem = (field, index) =>
    setForm((f) => ({ ...f, [field]: f[field].filter((_, i) => i !== index) }));

  const setSpec = (index, key, value) => {
    setForm((f) => {
      const specs = [...f.specifications];
      specs[index] = { ...specs[index], [key]: value };
      return { ...f, specifications: specs };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        mrp: form.mrp ? Number(form.mrp) : undefined,
        stock: Number(form.stock),
        images: form.images.map((i) => i.trim()).filter(Boolean),
        bulletPoints: form.bulletPoints.map((b) => b.trim()).filter(Boolean),
        specifications: form.specifications.filter((s) => s.key?.trim() && s.value?.trim()),
      };
      if (payload.images.length === 0) {
        toast.error("Please provide at least one image URL");
        setSaving(false);
        return;
      }
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/products", payload);
        toast.success("Product created");
      }
      navigate("/admin/products");
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader full />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-5">{isEdit ? "Edit Product" : "Add New Product"}</h1>

      <form onSubmit={handleSubmit} className="bg-white shadow-card rounded-md p-5 sm:p-6 flex flex-col gap-5 max-w-3xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="text-sm font-semibold text-gray-700">Title</label>
            <input required value={form.title} onChange={(e) => setField("title", e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Brand</label>
            <input required value={form.brand} onChange={(e) => setField("brand", e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Category</label>
            <input required value={form.category} onChange={(e) => setField("category", e.target.value)} className="input-field mt-1" placeholder="e.g. Electronics" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Sub-category</label>
            <input value={form.subCategory} onChange={(e) => setField("subCategory", e.target.value)} className="input-field mt-1" />
          </div>
          <div />
          <div>
            <label className="text-sm font-semibold text-gray-700">Price (₹)</label>
            <input required type="number" min="0" value={form.price} onChange={(e) => setField("price", e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">MRP (₹, optional)</label>
            <input type="number" min="0" value={form.mrp} onChange={(e) => setField("mrp", e.target.value)} className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Stock quantity</label>
            <input required type="number" min="0" value={form.stock} onChange={(e) => setField("stock", e.target.value)} className="input-field mt-1" />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold text-gray-700">Description</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            className="input-field mt-1"
          />
        </div>

        {/* Images */}
        <div>
          <label className="text-sm font-semibold text-gray-700">Image URLs</label>
          {form.images.map((img, i) => (
            <div key={i} className="flex gap-2 mt-1">
              <input
                value={img}
                onChange={(e) => setListItem("images", i, e.target.value)}
                placeholder="https://…"
                className="input-field"
              />
              <button type="button" onClick={() => removeListItem("images", i)} className="text-priceRed px-2">
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addListItem("images")}
            className="flex items-center gap-1 text-link text-sm mt-2"
          >
            <FaPlus size={10} /> Add image URL
          </button>
        </div>

        {/* Bullet points */}
        <div>
          <label className="text-sm font-semibold text-gray-700">Highlights (bullet points)</label>
          {form.bulletPoints.map((b, i) => (
            <div key={i} className="flex gap-2 mt-1">
              <input value={b} onChange={(e) => setListItem("bulletPoints", i, e.target.value)} className="input-field" />
              <button type="button" onClick={() => removeListItem("bulletPoints", i)} className="text-priceRed px-2">
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addListItem("bulletPoints")}
            className="flex items-center gap-1 text-link text-sm mt-2"
          >
            <FaPlus size={10} /> Add highlight
          </button>
        </div>

        {/* Specifications */}
        <div>
          <label className="text-sm font-semibold text-gray-700">Specifications</label>
          {form.specifications.map((s, i) => (
            <div key={i} className="flex gap-2 mt-1">
              <input
                value={s.key}
                onChange={(e) => setSpec(i, "key", e.target.value)}
                placeholder="Spec name"
                className="input-field"
              />
              <input
                value={s.value}
                onChange={(e) => setSpec(i, "value", e.target.value)}
                placeholder="Value"
                className="input-field"
              />
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, specifications: f.specifications.filter((_, idx) => idx !== i) }))}
                className="text-priceRed px-2"
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addListItem("specifications", { key: "", value: "" })}
            className="flex items-center gap-1 text-link text-sm mt-2"
          >
            <FaPlus size={10} /> Add specification
          </button>
        </div>

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setField("isFeatured", e.target.checked)} />
            Featured on homepage
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setField("isActive", e.target.checked)} />
            Active / visible to customers
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-accent hover:bg-accent-dark disabled:opacity-60 text-navy font-semibold px-6 py-2.5 rounded-md text-sm"
          >
            {saving ? "Saving…" : isEdit ? "Update Product" : "Create Product"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="text-gray-600 hover:text-gray-900 text-sm px-4"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;
