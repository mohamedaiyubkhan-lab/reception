import "./StatCard.css";
function StatCard({ title, value, icon: Icon, color = "#0d9488", note }) {
  return (
    <div className="stat-card">
      <div className="stat-card-info">
        <p className="stat-card-title">{title}</p>
        <h2 className="stat-card-value">{value}</h2>
        {note && <span className="stat-card-note">{note}</span>}
      </div>

      <div
        className="stat-card-icon"
        style={{
          backgroundColor: `${color}18`,
          color: color,
        }}
      >
        {Icon && <Icon size={26} />}
      </div>
    </div>
  );
}

export default StatCard;
