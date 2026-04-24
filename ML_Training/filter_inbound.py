from __future__ import annotations

import argparse
import csv
from pathlib import Path


DEFAULT_INPUT_PATH = Path("data/twcs/twcs.csv")
DEFAULT_OUTPUT_PATH = Path("data/twcs/inbound.csv")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Filter inbound tweets from the Kaggle customer support dataset."
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=DEFAULT_INPUT_PATH,
        help=f"Source CSV path. Defaults to {DEFAULT_INPUT_PATH}.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT_PATH,
        help=f"Destination CSV path. Defaults to {DEFAULT_OUTPUT_PATH}.",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Optional number of inbound rows to write before stopping.",
    )
    return parser.parse_args()


def is_inbound(value: str | None) -> bool:
    return str(value).strip().lower() == "true"


def filter_inbound_rows(
    input_path: Path,
    output_path: Path,
    limit: int | None = None,
) -> tuple[int, int]:
    if limit is not None and limit < 1:
        raise ValueError("--limit must be a positive integer.")
    if not input_path.exists():
        raise FileNotFoundError(f"Input file not found: {input_path}")

    output_path.parent.mkdir(parents=True, exist_ok=True)

    scanned_rows = 0
    written_rows = 0

    with input_path.open("r", encoding="utf-8", errors="replace", newline="") as src:
        reader = csv.DictReader(src)
        if reader.fieldnames is None:
            raise ValueError(f"Input file has no header row: {input_path}")
        if "inbound" not in reader.fieldnames:
            raise ValueError("Expected an 'inbound' column in the input CSV.")

        with output_path.open("w", encoding="utf-8", newline="") as dst:
            writer = csv.DictWriter(dst, fieldnames=reader.fieldnames)
            writer.writeheader()

            for row in reader:
                scanned_rows += 1
                if not is_inbound(row.get("inbound")):
                    continue

                writer.writerow(row)
                written_rows += 1

                if limit is not None and written_rows >= limit:
                    break

    return scanned_rows, written_rows


def main() -> None:
    args = parse_args()
    scanned_rows, written_rows = filter_inbound_rows(
        input_path=args.input,
        output_path=args.output,
        limit=args.limit,
    )
    print(
        f"Wrote {written_rows} inbound rows to {args.output} "
        f"after scanning {scanned_rows} rows from {args.input}."
    )


if __name__ == "__main__":
    main()
