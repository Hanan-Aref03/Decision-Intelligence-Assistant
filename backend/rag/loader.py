from typing import Dict, List

import pandas as pd

from .chunker import chunk_text


def load_tickets(
    csv_path: str,
    chunk_size: int | None = None,
    overlap: int = 50,
) -> List[Dict]:
    """Load tickets from CSV and optionally split long texts into chunks."""
    df = pd.read_csv(csv_path)
    if "text" not in df.columns:
        raise ValueError("Expected a 'text' column in the CSV input.")

    tickets = []
    for idx, row in df.iterrows():
        text = str(row["text"])
        priority = str(row.get("priority", "unknown"))
        chunks = [text]
        if chunk_size:
            chunks = chunk_text(text, chunk_size=chunk_size, overlap=overlap) or [text]

        for chunk_index, chunk in enumerate(chunks):
            tickets.append(
                {
                    "id": f"ticket_{idx}_chunk_{chunk_index}",
                    "text": chunk,
                    "metadata": {
                        "priority": priority,
                        "source_ticket_id": f"ticket_{idx}",
                        "chunk_index": chunk_index,
                        "length": len(chunk),
                    },
                }
            )
    return tickets
