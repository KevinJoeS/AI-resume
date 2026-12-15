function RepeatableSection({
  title,
  itemLabel,
  addLabel,
  emptyMessage,
  items,
  onAdd,
  onRemove,
  renderItem,
}) {
  return (
    <>
      <div
        className="repeatable-section-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <h3>{title}</h3>
        <button className="btn btn-secondary" onClick={onAdd}>
          + Add {addLabel}
        </button>
      </div>

      <div className="timeline-list">
        {items.length === 0 ? (
          <p
            className="repeatable-section-empty"
            style={{
              color: "var(--text-secondary)",
              textAlign: "center",
              padding: "20px",
            }}
          >
            {emptyMessage}
          </p>
        ) : (
          items.map((item, index) => (
            <div key={index} className="timeline-item">
              <div className="timeline-item-header">
                <h4 style={{ color: "var(--accent-light)" }}>
                  {itemLabel} #{index + 1}
                </h4>
                <button
                  className="btn btn-danger"
                  style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                  onClick={() => onRemove(index)}
                >
                  Delete
                </button>
              </div>
              {renderItem(item, index)}
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default RepeatableSection;
