import { useEffect, useState } from "react";
import api from "../services/api";
import { Bar, Pie } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement);

export default function AdminDashboardStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/stats").then(res => setStats(res.data));
  }, []);

  if (!stats) return <p>Chargement statistiques…</p>;

  return (
    <section>
      <h2>Tableau de bord Admin</h2>

      <div className="panel">
        <h3>Statistiques globales</h3>
        <p>Total ventes : <strong>{stats.totalSales} $</strong></p>
        <p>Total commandes : <strong>{stats.orderCount}</strong></p>
        <p>Total utilisateurs : <strong>{stats.userCount}</strong></p>
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Ventes par produit</h3>
        <Bar
          data={{
            labels: stats.topProducts.map(p => p.name),
            datasets: [
              {
                label: "Quantité vendue",
                data: stats.topProducts.map(p => p.totalQuantity),
                backgroundColor: "rgba(75, 192, 192, 0.6)",
              },
            ],
          }}
        />
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Répartition des statuts commandes</h3>
        <Pie
          data={{
            labels: Object.keys(stats.statusCount),
            datasets: [
              {
                data: Object.values(stats.statusCount),
                backgroundColor: ["#4caf50", "#2196f3", "#ff9800", "#f44336"],
              },
            ],
          }}
        />
      </div>
    </section>
  );
}
