import { useEffect, useState } from "react";
import { PayPalButtons } from "@paypal/react-paypal-js";
import orderService from "../services/orderService";
import { useAuth } from "../context/AuthContext";

export default function Cart() {
  const [cart, setCart] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("ecocart_cart") || "[]"));
  }, []);

  const removeItem = (idx) => {
    const copy = [...cart];
    copy.splice(idx, 1);
    setCart(copy);
    localStorage.setItem("ecocart_cart", JSON.stringify(copy));
  };

  const total = cart.reduce((s, i) => s + (i.price * i.qty), 0);

  const saveOrder = async (paymentId) => {
    try {
      const orderPayload = {
        items: cart.map((item) => ({
          productId: item._id,
          quantity: item.qty,
          price: item.price,
        })),
        paymentId,
      };

      await orderService.create(orderPayload);
      console.log("Commande enregistrée !");
    } catch (err) {
      console.error("Erreur lors de la sauvegarde de commande :", err);
      alert("⚠️ Erreur lors de l'enregistrement de la commande.");
    }
  };

  return (
    <section>
      <h2>Mon panier</h2>

      {cart.length === 0 ? (
        <p className="muted">Panier vide.</p>
      ) : (
        <>
          {/* Liste des produits */}
          <div className="cart-list">
            {cart.map((p, idx) => (
              <div key={idx} className="cart-item">
                <img src={p.imageUrl} alt="" />
                <div>
                  <h4>{p.name}</h4>
                  <p className="muted">{p.price} $</p>
                </div>

                <button
                  className="btn btn--danger btn--small"
                  onClick={() => removeItem(idx)}
                >
                  Retirer
                </button>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="cart-total">
            <span>Total</span>
            <strong>{total.toFixed(2)} $</strong>
          </div>

          {/* Paiement PayPal */}
          <div style={{ marginTop: "2rem" }}>
            <h3>Paiement</h3>

            <PayPalButtons
              style={{ layout: "vertical" }}
              createOrder={(data, actions) => {
                return actions.order.create({
                  purchase_units: [
                    {
                      amount: {
                        value: total.toFixed(2),
                      },
                    },
                  ],
                });
              }}
              onApprove={async (data, actions) => {
                const details = await actions.order.capture();

                // Sauvegarde commande dans MongoDB
                await saveOrder(details.id);

                alert(
                  `🎉 Paiement réussi ! Merci ${details.payer.name.given_name}`
                );

                // vider le panier après paiement
                localStorage.removeItem("ecocart_cart");
                setCart([]);
              }}
              onError={(err) => {
                console.error(err);
                alert("❌ Erreur lors du paiement.");
              }}
            />
          </div>
        </>
      )}
    </section>
  );
}
