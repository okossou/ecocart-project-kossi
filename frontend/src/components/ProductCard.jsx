export default function ProductCard({ p, onAdd }) {
  return (
    <div className="card">
      <img src={p.imageUrl} alt={p.name} className="card__img" />
      <div className="card__body">
        <h3>{p.name}</h3>
        <p className="muted">{p.category}</p>
        <div className="card__footer">
          <span className="price">{p.price?.toFixed(2)} $</span>
          <button className="btn btn--small" onClick={() => onAdd(p)}>
            Ajouter
          </button>
        </div>
      </div>
    </div>
  );
}
