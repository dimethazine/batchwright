import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { card } from "@/components/ui";

// The settings index. Only "Maintenance intervals" is built; the rest show the
// shape of a real admin portal and can be added later.
const SETTINGS = [
  { slug: "maintenance", name: "Maintenance intervals", description: "Price, labor hours and description for each mileage interval, by mileage group and variant." },
  { name: "Labor rates", description: "Hourly labor rate per service category." },
  { name: "Shop hours", description: "Opening hours for each day of the week and holidays." },
  { name: "Coupons and specials", description: "Discounts shown on the service menu." },
  { name: "Tire pricing", description: "Price per tire size and brand tier." },
  { name: "Online booking", description: "Whether customers can book online, and how far ahead." },
];

type Props = { params: Promise<{ id: string }> };

export default function LocationPage(props: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-gray-600">Loading location...</p>}>
      <LocationHome {...props} />
    </Suspense>
  );
}

async function LocationHome({ params }: Props) {
  await requireUser();
  const id = Number((await params).id);
  const location = Number.isInteger(id) ? await db.location.findUnique({ where: { id } }) : null;
  if (!location) notFound();

  return (
    <>
      <Breadcrumbs items={[{ label: "Locations", href: "/locations" }, { label: location.storeNumber }]} />
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold">{location.name}</h1>
        <p className="text-sm text-gray-600">
          Store {location.storeNumber} · {location.address}, {location.city}, {location.state} · {location.region} region
        </p>
      </div>
      <h2 className="mt-2 text-lg font-semibold">Settings</h2>
      <ul className={`${card} divide-y divide-gray-200 overflow-hidden`}>
        {SETTINGS.map((s) => {
          const body = (
            <>
              <span className="flex min-w-0 flex-col gap-1">
                <span className={`font-semibold ${s.slug ? "text-blue-700" : "text-gray-900"}`}>{s.name}</span>
                <span className="text-sm text-gray-600">{s.description}</span>
              </span>
              <span className="shrink-0 text-[13px] text-gray-600">{s.slug ? "Open" : "Coming soon"}</span>
            </>
          );
          return (
            <li key={s.name}>
              {s.slug ? (
                <Link href={`/locations/${location.id}/settings/${s.slug}`} className="flex items-center justify-between gap-6 px-5 py-4 hover:bg-gray-50">
                  {body}
                </Link>
              ) : (
                <div className="flex items-center justify-between gap-6 px-5 py-4">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
