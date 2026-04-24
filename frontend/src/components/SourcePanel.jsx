import StatusBadge from "./StatusBadge.jsx";

const formatSimilarity = (value) =>
  typeof value === "number" ? `${Math.round(value * 100)}% match` : "N/A";

export default function SourcePanel({ tickets = [] }) {
  return (
    <section className="sources-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Retrieved Context</p>
          <h2>Relevant historical tickets</h2>
        </div>
        <p className="section-copy">
          The retriever pulls nearby tickets from the vector store before the RAG
          answer is generated.
        </p>
      </div>

      {tickets.length === 0 ? (
        <div className="empty-panel">
          Submit a query to inspect which support tickets the backend retrieved.
        </div>
      ) : (
        <div className="source-list">
          {tickets.map((ticket, index) => (
            <article key={`${ticket.priority}-${index}`} className="source-item">
              <div className="source-meta">
                <strong>Ticket {index + 1}</strong>
                <StatusBadge value={ticket.priority} small />
                <span>{formatSimilarity(ticket.similarity)}</span>
              </div>
              <p>{ticket.text}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
