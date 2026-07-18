import Papa from "papaparse";
import { useState } from "react";

const requiredColumns = ["type", "description", "category", "amount", "date"];

function formatDisplayDate(dateValue) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${dateValue}T00:00:00`));
}

function formatDisplayAmount(type, amountValue) {
  const formattedAmount = amountValue.toFixed(2);
  return type === "income" ? `+$${formattedAmount}` : `-$${formattedAmount}`;
}

function normalizeType(type) {
  const normalizedType = String(type ?? "").trim().toLowerCase();
  return normalizedType === "income" ? "income" : "expense";
}

function parseCsvRow(row, index) {
  const type = normalizeType(row.type);
  const name = String(row.description ?? "").trim();
  const category = String(row.category ?? "").trim();
  const amountValue = Number(row.amount);
  const dateValue = String(row.date ?? "").trim();
  const errors = [];

  if (!name) {
    errors.push("description is required");
  }

  if (!category) {
    errors.push("category is required");
  }

  if (!Number.isFinite(amountValue) || amountValue <= 0) {
    errors.push("amount must be greater than 0");
  }

  if (!dateValue || Number.isNaN(new Date(`${dateValue}T00:00:00`).getTime())) {
    errors.push("date must use YYYY-MM-DD format");
  }

  if (errors.length > 0) {
    return {
      errors,
      rowNumber: index + 2,
    };
  }

  return {
    transaction: {
      id: crypto.randomUUID(),
      type,
      name,
      category,
      amountValue,
      amount: formatDisplayAmount(type, amountValue),
      date: formatDisplayDate(dateValue),
      dateValue,
    },
  };
}

function TransactionCsvImport({ onImportTransactions }) {
  const [message, setMessage] = useState("");
  const [invalidRows, setInvalidRows] = useState([]);
  const [isImporting, setIsImporting] = useState(false);

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setMessage("");
    setInvalidRows([]);

    if (!file) {
      return;
    }

    setIsImporting(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: async (results) => {
        const headers = results.meta.fields ?? [];
        const missingColumns = requiredColumns.filter(
          (column) => !headers.includes(column),
        );

        if (missingColumns.length > 0) {
          setMessage(`Missing required columns: ${missingColumns.join(", ")}.`);
          setIsImporting(false);
          event.target.value = "";
          return;
        }

        const parsedRows = results.data.map(parseCsvRow);
        const validTransactions = parsedRows
          .map((row) => row.transaction)
          .filter(Boolean);
        const invalidCsvRows = parsedRows.filter((row) => row.errors);

        if (validTransactions.length > 0) {
          await onImportTransactions(validTransactions);
        }

        setInvalidRows(invalidCsvRows);
        setMessage(
          `Imported ${validTransactions.length} transaction${
            validTransactions.length === 1 ? "" : "s"
          }.`,
        );
        setIsImporting(false);
        event.target.value = "";
      },
      error: (error) => {
        setMessage(`Could not read CSV file: ${error.message}`);
        setIsImporting(false);
        event.target.value = "";
      },
    });
  }

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-bold">Import CSV</h2>
        <p className="mt-2 text-sm text-slate-400">
          Upload a CSV with columns: type, description, category, amount, date.
        </p>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-300">CSV file</span>
        <input
          accept=".csv,text/csv"
          className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-emerald-400 file:px-4 file:py-2 file:font-bold file:text-slate-950"
          disabled={isImporting}
          onChange={handleFileChange}
          type="file"
        />
      </label>

      <div className="mt-4 rounded-2xl bg-slate-900/70 p-4 text-sm text-slate-300">
        <p className="font-medium text-white">Example row</p>
        <p className="mt-2 overflow-x-auto whitespace-nowrap text-slate-400">
          expense,Groceries,Food,74.50,2026-07-19
        </p>
      </div>

      {message ? (
        <p className="mt-4 rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {message}
        </p>
      ) : null}

      {invalidRows.length > 0 ? (
        <div className="mt-4 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-100">
          <p className="font-semibold">Rows skipped</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            {invalidRows.slice(0, 5).map((row) => (
              <li key={row.rowNumber}>
                Row {row.rowNumber}: {row.errors.join(", ")}
              </li>
            ))}
          </ul>
          {invalidRows.length > 5 ? (
            <p className="mt-2">And {invalidRows.length - 5} more row(s).</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export default TransactionCsvImport;
