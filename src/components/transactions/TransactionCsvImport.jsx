import Papa from "papaparse";
import { useState } from "react";

const requiredColumns = ["type", "description", "category", "amount", "date"];

// DBS/POSB digibank exports print account details and balances above the
// real header row, and use "D MMM YYYY" dates plus separate Debit/Credit
// columns instead of the app's own type/amount format. Detected by looking
// for this exact header rather than requiring the user to reformat it.
const dbsMonths = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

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

// DBS has shipped at least two different column layouts (older exports use
// Reference + Transaction Ref1/2/3; current exports use a single clean
// Description column instead). Rather than assume one fixed layout, find
// the header by the columns that matter (a leading "Transaction Date" plus
// both amount columns present anywhere in the row) and look up every other
// column by name, so a reordered or renamed column doesn't silently break
// detection the way a fixed-position check did.
function normalizeHeaderCell(cell) {
  return String(cell ?? "").trim().toLowerCase();
}

function isDbsHeaderRow(cells) {
  const normalizedCells = (cells ?? []).map(normalizeHeaderCell);
  return (
    normalizedCells[0] === "transaction date" &&
    normalizedCells.includes("debit amount") &&
    normalizedCells.includes("credit amount")
  );
}

function buildDbsColumnMap(headerCells) {
  const normalizedCells = (headerCells ?? []).map(normalizeHeaderCell);
  const indexOf = (name) => normalizedCells.indexOf(name);

  return {
    additionalReference: indexOf("additional reference"),
    clientReference: indexOf("client reference"),
    creditAmount: indexOf("credit amount"),
    debitAmount: indexOf("debit amount"),
    description: indexOf("description"),
    reference: indexOf("reference"),
    ref1: indexOf("transaction ref1"),
    ref2: indexOf("transaction ref2"),
    ref3: indexOf("transaction ref3"),
    transactionDate: indexOf("transaction date"),
  };
}

function cellAt(cells, columnIndex) {
  return columnIndex >= 0 ? cells[columnIndex] : "";
}

function parseDbsDate(value) {
  const match = String(value ?? "")
    .trim()
    .match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);

  if (!match) {
    return "";
  }

  const [, day, monthAbbreviation, year] = match;
  const month = dbsMonths[monthAbbreviation.toLowerCase()];

  return month ? `${year}-${month}-${day.padStart(2, "0")}` : "";
}

function parseDbsAmount(value) {
  const trimmed = String(value ?? "").trim().replace(/,/g, "");

  if (!trimmed) {
    return null;
  }

  const amount = Number(trimmed);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

function joinNonEmpty(parts) {
  const cleaned = parts.map((part) => String(part ?? "").trim()).filter(Boolean);
  return cleaned.length > 0 ? cleaned.join(" - ") : "";
}

function buildDbsDescription(cells, columnMap) {
  // Prefer a single clean "Description" column when the export has one.
  const descriptionText = String(cellAt(cells, columnMap.description) ?? "").trim();

  if (descriptionText) {
    return descriptionText;
  }

  // Older layout: no Description column, only Reference + up to three
  // Transaction Ref columns to piece a description together from.
  const referenceBased = joinNonEmpty([
    cellAt(cells, columnMap.reference),
    cellAt(cells, columnMap.ref1),
    cellAt(cells, columnMap.ref2),
    cellAt(cells, columnMap.ref3),
  ]);

  if (referenceBased) {
    return referenceBased;
  }

  // Last resort: whatever reference-like text the row does have.
  return (
    joinNonEmpty([
      cellAt(cells, columnMap.clientReference),
      cellAt(cells, columnMap.additionalReference),
    ]) || "DBS transaction"
  );
}

function parseDbsRow(cells, columnMap, index) {
  const dateValue = parseDbsDate(cellAt(cells, columnMap.transactionDate));
  const debitAmount = parseDbsAmount(cellAt(cells, columnMap.debitAmount));
  const creditAmount = parseDbsAmount(cellAt(cells, columnMap.creditAmount));
  const errors = [];

  if (!dateValue) {
    errors.push('date could not be read (expected "D MMM YYYY", e.g. 11 Dec 2019)');
  }

  if (debitAmount === null && creditAmount === null) {
    errors.push("no debit or credit amount found on this row");
  }

  if (errors.length > 0) {
    return {
      errors,
      rowNumber: index + 1,
    };
  }

  const type = creditAmount !== null ? "income" : "expense";
  const amountValue = creditAmount !== null ? creditAmount : debitAmount;
  const name = buildDbsDescription(cells, columnMap);

  return {
    transaction: {
      id: crypto.randomUUID(),
      type,
      name,
      // DBS exports don't include a spending category at all. Everything
      // lands here so nothing gets silently dropped - re-categorize from
      // the transaction list afterward.
      category: "Uncategorized",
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

  async function finishImport(parsedRows, event) {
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
  }

  function importGenericCsv(file, event) {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: (results) => {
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

        finishImport(results.data.map(parseCsvRow), event);
      },
      error: (error) => {
        setMessage(`Could not read CSV file: ${error.message}`);
        setIsImporting(false);
        event.target.value = "";
      },
    });
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setMessage("");
    setInvalidRows([]);

    if (!file) {
      return;
    }

    setIsImporting(true);

    Papa.parse(file, {
      skipEmptyLines: "greedy",
      complete: (rawResult) => {
        const rows = rawResult.data;
        const dbsHeaderIndex = rows.findIndex(isDbsHeaderRow);

        if (dbsHeaderIndex !== -1) {
          const columnMap = buildDbsColumnMap(rows[dbsHeaderIndex]);
          const dataRows = rows
            .slice(dbsHeaderIndex + 1)
            .filter((cells) => cells.some((cell) => String(cell ?? "").trim() !== ""));

          finishImport(
            dataRows.map((cells, index) => parseDbsRow(cells, columnMap, index)),
            event,
          );
          return;
        }

        importGenericCsv(file, event);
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
          Upload a CSV with columns: type, description, category, amount,
          date - or a DBS/POSB digibank transaction export, detected and
          converted automatically.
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
        <p className="mt-3 text-xs text-slate-500">
          DBS/POSB imports land with category "Uncategorized" since the bank
          export doesn't include one - edit them afterward to sort into your
          real categories.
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
