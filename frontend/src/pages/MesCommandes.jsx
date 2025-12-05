import { useEffect, useState } from "react";
import orderService from "../services/orderService";

export default function MesCommandes() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    orderService.getMine().then((res) => setOrders(res.data));
  }, []);

  return (
    <section>
      <h2>Mes commandes</h2>

      {orders.length === 0 ? (
        <p>Aucune commande.</p>
      ) : (
        orders.map((o) => (
          <div
            key={o._id}
            className="panel"
            style={{ marginTop: "1rem", padding: "1rem" }}
          >
            <h3>Commande #{o._id}</h3>
            <p>Total : {o.totalAmount} $</p>
            <p>Statut : {o.status}</p>

            <h4>Articles :</h4>
            {o.items.map((item, i) => (
              <div
                key={i}
                style={{
                  marginTop: ".3rem",
                  padding: ".4rem",
                  background: "rgba(255,255,255,0.1)",
                  borderRadius: "6px",
                }}
              >
                {item.quantity} × {item.product?.name} — {item.price} $
              </div>
            ))}
          </div>
        ))
      )}
    </section>
  );
}
