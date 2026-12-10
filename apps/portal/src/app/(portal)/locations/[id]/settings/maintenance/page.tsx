import { Suspense } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { INTERVALS, MILEAGE_GROUPS, VARIANTS, isVariant } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MaintenanceForm } from "./MaintenanceForm";
import { SelectionBar } from "./SelectionBar";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ variant?: string; group?: string }>;
};

export default function MaintenancePage(props: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-gray-600">Loading settings...</p>}>
      <Maintenance {...props} />
    </Suspense>
  );
}

async function Maintenance({ params, searchParams }: Props) {
  await requireUser();
  const id = Number((await params).id);
  const sp = await searchParams;
  const variant = isVariant(sp.variant) ? sp.variant : VARIANTS[0].id;
  const group = MILEAGE_GROUPS.some((g) => g.id === Number(sp.group)) ? Number(sp.group) : 1;

  const location = Number.isInteger(id) ? await db.location.findUnique({ where: { id } }) : null;
  if (!location) notFound();

  const rows = await db.maintenanceSetting.findMany({
    where: { locationId: id, variant, mileageGroup: group },
    orderBy: { intervalMiles: "asc" },
    select: { intervalMiles: true, enabled: true, priceCents: true, laborHours: true, description: true },
  });

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Locations", href: "/locations" },
          { label: location.name, href: `/locations/${location.id}` },
          { label: "Maintenance intervals" },
        ]}
      />
      <div className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold">Maintenance intervals</h1>
        <p className="max-w-[720px] text-sm text-gray-600">
          Pick a variant and a mileage group, then edit its {INTERVALS.length} intervals. This location has{" "}
          {VARIANTS.length} variants × {MILEAGE_GROUPS.length} groups × {INTERVALS.length} intervals ={" "}
          {(VARIANTS.length * MILEAGE_GROUPS.length * INTERVALS.length).toLocaleString("en-US")} values.
        </p>
      </div>
      <SelectionBar variant={variant} group={group} />
      {/* key resets the form's inputs when the selection changes */}
      <MaintenanceForm key={`${variant}-${group}`} locationId={location.id} variant={variant} group={group} rows={rows} />
    </>
  );
}
