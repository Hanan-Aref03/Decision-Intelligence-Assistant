import { useState } from "react";

const SAMPLE_QUERIES = [
  "My refund still hasn't arrived and I need help today.",
  "My app crashes every time I try to upload a file.",
  "How do I update my billing email on the account?",
];

export default function QueryInput({ onSubmit, isLoading }) {
  const [value, setValue] = useState(SAMPLE_QUERIES[0]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(value);
  };

  return (
    <section className="composer-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Ask The Assistant</p>
          <h2>Run a support question through the backend</h2>
        </div>
        <p className="section-copy">
          Submit a ticket-like query and compare retrieved evidence, RAG output,
          and urgency predictions side by side.
        </p>
      </div>

      <form className="query-form" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="query-text">
          Customer message
        </label>
        <textarea
          id="query-text"
          className="query-textarea"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Describe the customer issue here..."
          rows={5}
        />

        <div className="sample-row">
          {SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              className="sample-chip"
              onClick={() => setValue(sample)}
            >
              {sample}
            </button>
          ))}
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="primary-button"
            disabled={isLoading || !value.trim()}
          >
            {isLoading ? "Analyzing..." : "Run Analysis"}
          </button>
        </div>
      </form>
    </section>
  );
}
