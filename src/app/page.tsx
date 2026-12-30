import { UrlCalculator } from "@/components/calculator/url-calculator";
import { LATEST_YEAR } from "@/components/calculator/config";
import { Container } from "@/components/ui/container";

export default function Home() {
  return (
    <Container className="py-5 sm:py-8">
      <div className="mb-5 max-w-2xl sm:mb-8">
        <h1 className="text-2xl leading-tight font-semibold text-ink sm:text-4xl">
          Calculá tus puentes de {LATEST_YEAR}
        </h1>
        <p className="mt-1 text-ink-muted sm:mt-2 sm:text-lg">
          Descubrí cómo disfrutar más días libres usando menos días de
          vacaciones.
        </p>
      </div>
      <UrlCalculator />
    </Container>
  );
}
