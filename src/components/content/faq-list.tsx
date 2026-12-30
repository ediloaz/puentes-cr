import type { Faq } from "@/seo/faqs";
import { ContentSection } from "./content-section";
import { textLink } from "./styles";

/** Questions as H3 with their answers in plain view, readable without JavaScript. */
export function FaqList({ faqs }: { faqs: readonly Faq[] }) {
  if (faqs.length === 0) return null;
  return (
    <ContentSection title="Preguntas frecuentes">
      <div className="flex flex-col gap-6">
        {faqs.map((faq) => (
          <div key={faq.question}>
            <h3 className="text-lg font-semibold text-ink">{faq.question}</h3>
            <p className="mt-1 text-ink">
              <Answer {...faq} />
            </p>
          </div>
        ))}
      </div>
    </ContentSection>
  );
}

/** The answer, with its link on the label when the text names it. */
function Answer({ answer, link }: Faq) {
  if (!link) return answer;
  const anchor = (
    <a href={link.href} className={textLink}>
      {link.label}
    </a>
  );
  const at = answer.indexOf(link.label);
  if (at === -1) {
    return (
      <>
        {answer} {anchor}.
      </>
    );
  }
  return (
    <>
      {answer.slice(0, at)}
      {anchor}
      {answer.slice(at + link.label.length)}
    </>
  );
}
