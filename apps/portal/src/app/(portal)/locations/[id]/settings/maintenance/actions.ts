"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { INTERVALS, MILEAGE_GROUPS, VARIANTS, isVariant } from "@/lib/catalog";

export type SubmittedRow = { enabled: boolean; price: string; laborHours: string; description: string };
export type SaveState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** What the user typed, so a failed save doesn't wipe their edits. */
  submitted?: Record<string, SubmittedRow>;
};

const Row = z.object({
  enabled: z.boolean(),
  price: z.coerce.number({ error: "Price must be a number" }).min(0, "Price can't be negative").max(10000, "Price is too high"),
  laborHours: z.coerce.number({ error: "Hours must be a number" }).min(0).max(24, "Hours must be 24 or less"),
  description: z.string().trim().min(1, "Description is required").max(120, "Keep it under 120 characters"),
});

export async function saveMaintenance(_prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireUser();
  const locationId = Number(formData.get("locationId"));
  const variant = String(formData.get("variant"));
  const group = Number(formData.get("group"));
  if (!isVariant(variant) || !MILEAGE_GROUPS.some((g) => g.id === group) || !Number.isInteger(locationId)) {
    return { ok: false, message: "Unknown location, variant or mileage group." };
  }

  const errors: Record<string, string> = {};
  const submitted: Record<string, SubmittedRow> = {};
  const rows = INTERVALS.map((interval) => {
    const raw = {
      enabled: formData.get(`${interval}.enabled`) === "on",
      price: String(formData.get(`${interval}.price`) ?? ""),
      laborHours: String(formData.get(`${interval}.laborHours`) ?? ""),
      description: String(formData.get(`${interval}.description`) ?? ""),
    };
    submitted[String(interval)] = raw;
    const parsed = Row.safeParse(raw);
    if (!parsed.success) {
      errors[String(interval)] = parsed.error.issues[0].message;
      return null;
    }
    return { interval, ...parsed.data };
  });
  if (Object.keys(errors).length > 0) {
    return { ok: false, message: "Nothing was saved. Fix the highlighted rows.", errors, submitted };
  }

  await db.$transaction([
    ...rows.map((r) =>
      db.maintenanceSetting.update({
        where: {
          locationId_variant_mileageGroup_intervalMiles: {
            locationId, variant, mileageGroup: group, intervalMiles: r!.interval,
          },
        },
        data: {
          enabled: r!.enabled,
          priceCents: Math.round(r!.price * 100),
          laborHours: r!.laborHours,
          description: r!.description,
        },
      }),
    ),
    db.location.update({ where: { id: locationId }, data: { updatedAt: new Date() } }),
  ]);

  refresh(); // re-render the page with the saved values
  const variantLabel = VARIANTS.find((v) => v.id === variant)!.label;
  return { ok: true, message: `Saved ${rows.length} intervals for ${variantLabel}, group ${String(group).padStart(2, "0")}.` };
}
