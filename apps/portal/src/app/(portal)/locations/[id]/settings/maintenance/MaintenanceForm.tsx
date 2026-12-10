"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveMaintenance, type SaveState } from "./actions";
import { card, primaryButton, secondaryButton, th } from "@/components/ui";

export type Row = {
  intervalMiles: number;
  enabled: boolean;
  priceCents: number;
  laborHours: number;
  description: string;
};

const cell = "h-10 w-full rounded-md border border-gray-300 bg-white px-2.5 text-sm focus:outline-2 focus:outline-blue-700";

export function MaintenanceForm(props: { locationId: number; variant: string; group: number; rows: Row[] }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveMaintenance, {});

  return (
    <form action={action} className="flex flex-col gap-5" aria-label="Maintenance intervals">
      <input type="hidden" name="locationId" value={props.locationId} />
      <input type="hidden" name="variant" value={props.variant} />
      <input type="hidden" name="group" value={props.group} />

      {state.message && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            state.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[760px] border-separate border-spacing-0">
          <thead className="bg-gray-50">
            <tr className="[&>th]:border-b [&>th]:border-gray-200">
              <th scope="col" className={`${th} w-[13%]`}>Interval</th>
              <th scope="col" className={`${th} w-[9%]`}>Enabled</th>
              <th scope="col" className={`${th} w-[14%]`}>Price ($)</th>
              <th scope="col" className={`${th} w-[14%]`}>Labor hours</th>
              <th scope="col" className={`${th} w-[50%]`}>Menu description</th>
            </tr>
          </thead>
          <tbody className="[&>tr:last-child>*]:border-b-0">
            {props.rows.map((r) => {
              const miles = r.intervalMiles.toLocaleString("en-US");
              const error = state.errors?.[String(r.intervalMiles)];
              const typed = state.submitted?.[String(r.intervalMiles)];
              return (
                <tr key={r.intervalMiles} data-interval={r.intervalMiles} className={`[&>*]:border-b [&>*]:border-gray-200 [&>*]:px-3 [&>*]:py-2 ${error ? "bg-red-50" : ""}`}>
                  <th scope="row" className="text-left text-sm font-semibold">
                    {miles} mi
                    {error && <span className="block text-xs font-normal text-red-700">{error}</span>}
                  </th>
                  <td>
                    <input type="checkbox" name={`${r.intervalMiles}.enabled`} defaultChecked={typed ? typed.enabled : r.enabled}
                      aria-label={`Enabled at ${miles} mi`} className="size-5 accent-blue-700" />
                  </td>
                  <td>
                    <input type="text" inputMode="decimal" name={`${r.intervalMiles}.price`}
                      defaultValue={typed?.price ?? (r.priceCents / 100).toFixed(2)} aria-label={`Price at ${miles} mi`} className={cell} />
                  </td>
                  <td>
                    <input type="text" inputMode="decimal" name={`${r.intervalMiles}.laborHours`}
                      defaultValue={typed?.laborHours ?? r.laborHours.toFixed(1)} aria-label={`Labor hours at ${miles} mi`} className={cell} />
                  </td>
                  <td>
                    <input type="text" name={`${r.intervalMiles}.description`} defaultValue={typed?.description ?? r.description}
                      aria-label={`Description at ${miles} mi`} className={cell} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Link href={`/locations/${props.locationId}`} className={secondaryButton}>Cancel</Link>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
