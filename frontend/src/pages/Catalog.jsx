import { useEffect, useState } from "react";
import productService from "../services/productService";
import ProductCard from "../components/ProductCard";

export default function Catalog() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productService.getAll()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(q.toLowerCase())
  );

  const addToCart = (p) => {
    const cart = JSON.parse(localStorage.getItem("ecocart_cart") || "[]");
    cart.push({ ...p, qty: 1 });
    localStorage.setItem("ecocart_cart", JSON.stringify(cart));
    alert("Produit ajouté !");
  };

  if (loading) return <p>Chargement...</p>;

  return (
    <section>
      <div className="title-row">
        <h2>Catalogue de produits</h2>
        <input
          className="input"
          placeholder="Rechercher un produit..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="grid">
        {filtered.map(p => (
          <ProductCard key={p._id} p={p} onAdd={addToCart} />
        ))}
      </div>
    </section>
  );
}
