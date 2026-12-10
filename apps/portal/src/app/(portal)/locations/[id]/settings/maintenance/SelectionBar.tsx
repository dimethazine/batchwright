"use client";

import { useRouter, usePathname } from "next/navigation";
import { MILEAGE_GROUPS, VARIANTS } from "@/lib/catalog";
import { card } from "@/components/ui";

const select = "h-11 min-w-60 rounded-lg border border-gray-300 bg-white px-3 text-sm";

// Changing either dropdown loads that variant + group (it's in the URL, so links can deep-link to it).
export function SelectionBar({ variant, group }: { variant: string; group: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const go = (v: string, g: number) => router.push(`${pathname}?variant=${v}&group=${g}`);

  return (
    <div className={`${card} flex flex-wrap gap-4 px-5 py-4`}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="variant" className="text-[13px] font-medium">Variant</label>
        <select id="variant" value={variant} onChange={(e) => go(e.target.value, group)} className={select}>
          {VARIANTS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="group" className="text-[13px] font-medium">Mileage group</label>
        <select id="group" value={group} onChange={(e) => go(variant, Number(e.target.value))} className={select}>
          {MILEAGE_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
        </select>
      </div>
    </div>
  );
}
