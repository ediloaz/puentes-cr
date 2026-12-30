import { PendingConfigScript } from "@/components/calculator/pending-config";
import { UrlCalculator } from "@/components/calculator/url-calculator";
import { HomeContent } from "@/components/content/home-content";
import { JsonLd } from "@/components/content/json-ld";
import { Container } from "@/components/ui/container";
import { homeFaqs } from "@/seo/faqs";
import { pageMetadata } from "@/seo/metadata";
import { homeCopy, LATEST_YEAR } from "@/seo/pages";
import {
  faqNode,
  jsonLdGraph,
  webApplicationNode,
  websiteNode,
} from "@/seo/structured-data";

const copy = homeCopy(LATEST_YEAR);

/** The canonical is the clean URL, also when the calculator comes with parameters. */
export const metadata = pageMetadata(copy, { absoluteTitle: true });

export default function Home() {
  return (
    <Container className="py-5 sm:py-8">
      <JsonLd
        data={jsonLdGraph([
          websiteNode(copy.description),
          webApplicationNode(copy),
          faqNode(copy.path, homeFaqs(LATEST_YEAR)),
        ])}
      />
      <div className="mb-5 max-w-2xl sm:mb-8">
        <h1 className="text-2xl leading-tight font-semibold text-ink sm:text-4xl">
          {copy.heading}
        </h1>
        <p className="mt-1 text-ink-muted sm:mt-2 sm:text-lg">
          Descubrí cómo disfrutar más días libres usando menos días de
          vacaciones.
        </p>
      </div>
      <PendingConfigScript />
      <UrlCalculator />
      <HomeContent year={LATEST_YEAR} />
    </Container>
  );
}
