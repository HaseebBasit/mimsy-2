import { PatternsCatalog } from "@/components/PatternsCatalog";
import { fetchPublicPatternsApi } from "@/lib/api";

export default async function PatternsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ q }, records] = await Promise.all([
    searchParams,
    fetchPublicPatternsApi(),
  ]);
  const initialQuery = (Array.isArray(q) ? q[0] : q) ?? "";

  return (
    <PatternsCatalog
      // An empty result usually means the API was waking up; let the browser retry.
      initialPatterns={records.length > 0 ? records : null}
      initialQuery={initialQuery}
    />
  );
}
