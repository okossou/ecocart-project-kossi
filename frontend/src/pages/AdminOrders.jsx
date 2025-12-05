import { useEffect, useState } from "react";
import orderService from "../services/orderService";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const load = async () => {
    const { data } = await orderService.getAll();
    setOrders(data);
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (id, newStatus) => {
    await orderService.updateStatus(id, newStatus);
    await load();
  };

  return (
    <section>
      <h2>Gestion des commandes</h2>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Liste des commandes</h3>

        {orders.length === 0 ? (
          <p>Aucune commande.</p>
        ) : (
          orders.map((o) => (
            <div
              key={o._id}
              style={{
                padding: ".7rem",
                marginTop: ".5rem",
                background: "rgba(255,255,255,0.05)",
                borderRadius: "8px",
              }}
            >
              <p>
                <strong>{o.user?.email}</strong> — {o.totalAmount} $
              </p>

              <p>Date : {new Date(o.createdAt).toLocaleString()}</p>

              <h4 style={{ marginTop: "0.5rem" }}>Articles</h4>

              {o.items.map((item, i) => (
                <div
                  key={i}
                  style={{
                    padding: ".4rem",
                    background: "rgba(255,255,255,0.1)",
                    borderRadius: "5px",
                    marginTop: ".3rem",
                  }}
                >
                  {item.quantity} × {item.product?.name} — {item.price} $
                </div>
              ))}

              <div style={{ marginTop: ".7rem" }}>
                <label>Statut :</label>
                <select
                  value={o.status}
                  className="input"
                  onChange={(e) => changeStatus(o._id, e.target.value)}
                >
                  <option value="pending">En attente</option>
                  <option value="paid">Payé</option>
                  <option value="shipped">Expédié</option>
                  <option value="delivered">Livré</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
