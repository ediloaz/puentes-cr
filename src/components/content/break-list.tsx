import {
  holidayNames,
  rangeSentence,
  requestedDates,
  summary,
} from "@/components/results/copy";
import type { Recommendation } from "@/domain";

/** Precomputed recommendations, best first, as plain static text. */
export function BreakList({
  recommendations,
}: {
  recommendations: readonly Recommendation[];
}) {
  return (
    <ol className="flex flex-col gap-3">
      {recommendations.map((recommendation) => {
        const holidays = holidayNames(recommendation);
        return (
          <li
            key={recommendation.start}
            className="border-l-4 border-line py-1 pl-4 first:border-primary"
          >
            <p className="font-semibold text-ink">{summary(recommendation)}</p>
            <p className="text-sm text-ink">{rangeSentence(recommendation)}</p>
            <p className="text-sm text-ink-muted">
              Solicitá:{" "}
              <strong className="font-semibold text-ink">
                {requestedDates(recommendation)}
              </strong>
              .{holidays ? ` Aprovecha: ${holidays}.` : null}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
