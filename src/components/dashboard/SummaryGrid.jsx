import { summaryCards as fallbackSummaryCards } from "../../data/dashboardData";
import SummaryCard from "./SummaryCard";

function SummaryGrid({ summaryCards = fallbackSummaryCards }) {
  return (
    <section
      aria-label="Monthly finance summary"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {summaryCards.map((card) => (
        <SummaryCard key={card.label} {...card} />
      ))}
    </section>
  );
}

export default SummaryGrid;
