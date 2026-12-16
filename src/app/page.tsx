import PortfolioShell from "@/components/portfolio-shell";
import { emptyPublicPortfolio, getPublicPortfolio } from "@/lib/public-portfolio";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let portfolio = emptyPublicPortfolio;
  try {
    portfolio = await getPublicPortfolio();
  } catch {
    portfolio = emptyPublicPortfolio;
  }
  return <PortfolioShell portfolio={portfolio} />;
}
