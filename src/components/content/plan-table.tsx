import { count, requestedDates } from "@/components/results/copy";
import { formatShortDateRange, type Recommendation } from "@/domain";

export interface PlanRow {
  readonly vacationDays: number;
  readonly recommendation: Recommendation | null;
}

const cell = "py-3 pr-3 align-top last:pr-0";

/** Best stretch for each amount of vacation days, one row each. */
export function PlanTable({
  caption,
  rows,
}: {
  caption: string;
  rows: readonly PlanRow[];
}) {
  return (
    <table className="w-full border-collapse text-left text-sm sm:text-base">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b-2 border-line-strong text-xs tracking-wide text-ink-muted uppercase">
          <th scope="col" className={`${cell} font-semibold`}>
            Vacaciones
          </th>
          <th scope="col" className={`${cell} font-semibold`}>
            Días libres
          </th>
          <th scope="col" className={`${cell} font-semibold`}>
            Pedí
          </th>
          <th scope="col" className={`${cell} font-semibold`}>
            Período
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ vacationDays, recommendation }) => (
          <tr key={vacationDays} className="border-b border-line">
            <th scope="row" className={`${cell} font-semibold text-ink`}>
              {count(vacationDays, "día", "días")}
            </th>
            {recommendation ? (
              <>
                <td className={`${cell} font-semibold text-primary`}>
                  {recommendation.totalDays}
                </td>
                <td className={cell}>{requestedDates(recommendation)}</td>
                <td className={cell}>
                  {formatShortDateRange(
                    recommendation.start,
                    recommendation.end,
                  ).replace(/\.$/, "")}
                </td>
              </>
            ) : (
              <td colSpan={3} className={`${cell} text-ink-muted`}>
                Sin un puente que incluya los feriados.
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
