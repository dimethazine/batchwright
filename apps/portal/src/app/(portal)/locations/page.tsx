import { Suspense } from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { card, input, secondaryButton, th, td } from "@/components/ui";

const PAGE_SIZE = 25;

type Props = { searchParams: Promise<{ page?: string; q?: string }> };

export default function LocationsPage(props: Props) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold">Locations</h1>
        <p className="text-sm text-gray-600">Pick a location to view or change its settings.</p>
      </div>
      <Suspense fallback={<p className="text-sm text-gray-600">Loading locations...</p>}>
        <LocationTable {...props} />
      </Suspense>
    </>
  );
}

async function LocationTable({ searchParams }: Props) {
  await requireUser();
  const { page: pageParam, q = "" } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const query = q.trim();
  const where = query
    ? { OR: [{ name: { contains: query } }, { city: { contains: query } }, { storeNumber: { contains: query } }] }
    : {};

  const [total, locations] = await Promise.all([
    db.location.count({ where }),
    db.location.findMany({ where, orderBy: { storeNumber: "asc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);
  const pageHref = (p: number) => `/locations?${new URLSearchParams({ ...(query && { q: query }), page: String(p) })}`;

  return (
    <>
      <form role="search" className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="q" className="text-[13px] font-medium">Search</label>
          <input id="q" name="q" type="search" defaultValue={query} placeholder="Name, city or store #" className={`${input} w-72`} />
        </div>
        <button type="submit" className={secondaryButton}>Search</button>
      </form>

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[720px] border-separate border-spacing-0" data-testid="locations-table">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className={`${th} w-[12%] border-b border-gray-200`}>Store #</th>
              <th scope="col" className={`${th} w-[34%] border-b border-gray-200`}>Location</th>
              <th scope="col" className={`${th} w-[22%] border-b border-gray-200`}>City</th>
              <th scope="col" className={`${th} w-[14%] border-b border-gray-200`}>Region</th>
              <th scope="col" className={`${th} w-[18%] border-b border-gray-200`}>Last updated</th>
            </tr>
          </thead>
          <tbody className="[&>tr:last-child>*]:border-b-0">
            {locations.map((loc) => (
              <tr key={loc.id} className="hover:bg-gray-50 [&>*]:border-b [&>*]:border-gray-200">
                <td className={`${td} text-gray-600`}>{loc.storeNumber}</td>
                <th scope="row" className={`${td} text-left font-medium`}>
                  <Link href={`/locations/${loc.id}`} className="text-blue-700 hover:underline">{loc.name}</Link>
                </th>
                <td className={td}>{loc.city}, {loc.state}</td>
                <td className={td}>{loc.region}</td>
                <td className={`${td} text-gray-600`}>{loc.updatedAt.toLocaleDateString("en-US", { dateStyle: "medium" })}</td>
              </tr>
            ))}
            {locations.length === 0 && (
              <tr><td colSpan={5} className={`${td} text-gray-600`}>No locations match “{query}”.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-gray-600">Showing {first} to {last} of {total}</span>
        <div className="flex items-center gap-2">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className={secondaryButton} rel="prev">Previous</Link>
          ) : (
            <span className={`${secondaryButton} pointer-events-none opacity-50`} aria-disabled="true">Previous</span>
          )}
          <span className="px-2 text-sm">Page {page} of {pageCount}</span>
          {page < pageCount ? (
            <Link href={pageHref(page + 1)} className={secondaryButton} rel="next">Next</Link>
          ) : (
            <span className={`${secondaryButton} pointer-events-none opacity-50`} aria-disabled="true">Next</span>
          )}
        </div>
      </nav>
    </>
  );
}
