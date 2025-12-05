import { useEffect, useState, useMemo } from "react";
import productService from "../services/productService";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
    imageUrl: "",
    stock: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAll();
      setProducts(data);
    } catch (e) {
      setError("Impossible de charger les produits.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const s = search.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        (p.category || "").toLowerCase().includes(s)
    );
  }, [search, products]);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      name: form.name,
      price: Number(form.price),
      category: form.category,
      description: form.description,
      imageUrl: form.imageUrl,
      stock: Number(form.stock),
    };

    try {
      if (editingId) {
        await productService.update(editingId, payload);
      } else {
        await productService.create(payload);
      }

      setForm({
        name: "",
        price: "",
        category: "",
        description: "",
        imageUrl: "",
        stock: "",
      });
      setEditingId(null);
      await loadProducts();
    } catch (err) {
      setError("Erreur lors de l’enregistrement.");
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Supprimer ce produit ?")) return;

    try {
      await productService.remove(id);
      await loadProducts();
    } catch {
      setError("Impossible de supprimer ce produit.");
    }
  };

  const onEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      price: p.price,
      category: p.category || "",
      description: p.description || "",
      imageUrl: p.imageUrl || "",
      stock: p.stock || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section>
      <h2>Gestion des produits</h2>

      {/* FORM */}
      <form className="panel" onSubmit={onSubmit} style={{ marginTop: "1rem" }}>
        <h3>{editingId ? "Modifier" : "Ajouter"} un produit</h3>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <div className="grid-2">
          <div>
            <label>Nom</label>
            <input
              name="name"
              className="input"
              value={form.name}
              onChange={onChange}
            />
          </div>

          <div>
            <label>Prix</label>
            <input
              name="price"
              type="number"
              className="input"
              value={form.price}
              onChange={onChange}
            />
          </div>

          <div>
            <label>Catégorie</label>
            <input
              name="category"
              className="input"
              value={form.category}
              onChange={onChange}
            />
          </div>

          <div>
            <label>Stock</label>
            <input
              name="stock"
              type="number"
              className="input"
              value={form.stock}
              onChange={onChange}
            />
          </div>
        </div>

        <div style={{ marginTop: "1rem" }}>
          <label>Description</label>
          <textarea
            name="description"
            rows="3"
            className="input"
            value={form.description}
            onChange={onChange}
          />
        </div>

        <div style={{ marginTop: "1rem" }}>
          <label>Image URL</label>
          <input
            name="imageUrl"
            className="input"
            value={form.imageUrl}
            onChange={onChange}
          />
        </div>

        <button className="btn" style={{ marginTop: "1rem" }}>
          {editingId ? "Mettre à jour" : "Ajouter"}
        </button>

        {editingId && (
          <button
            type="button"
            className="btn btn--ghost"
            style={{ marginLeft: "1rem" }}
            onClick={() => setEditingId(null)}
          >
            Annuler
          </button>
        )}
      </form>

      {/* SEARCH */}
      <input
        className="input"
        style={{ marginTop: "1rem" }}
        placeholder="Rechercher…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* TABLE */}
      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Liste des produits</h3>

        {loading ? (
          <p>Chargement…</p>
        ) : filteredProducts.length === 0 ? (
          <p>Aucun produit.</p>
        ) : (
          filteredProducts.map((p) => (
            <div
              key={p._id}
              className="table-row"
              style={{
                display: "grid",
                gridTemplateColumns: "80px 1fr 1fr 100px 120px",
                alignItems: "center",
                marginBottom: ".5rem",
                padding: ".5rem",
                background: "rgba(255,255,255,0.04)",
                borderRadius: "8px",
              }}
            >
              <img
                src={p.imageUrl}
                alt=""
                style={{
                  width: 60,
                  height: 60,
                  objectFit: "cover",
                  borderRadius: "8px",
                }}
              />

              <span>{p.name}</span>
              <span>{p.category}</span>
              <span>{p.price} $</span>

              <div style={{ display: "flex", gap: ".5rem" }}>
                <button className="btn btn--small" onClick={() => onEdit(p)}>
                  Modifier
                </button>
                <button
                  className="btn btn--danger btn--small"
                  onClick={() => onDelete(p._id)}
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
