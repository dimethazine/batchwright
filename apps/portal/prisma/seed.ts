// Seeds the fictional Northwind Auto Service: one admin user, N locations,
// and every maintenance config (4 variants x 32 groups x 10 intervals per location).
import "dotenv/config";
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";
import { INTERVALS, MILEAGE_GROUPS, VARIANTS, defaultSetting } from "../src/lib/catalog";

const LOCATION_COUNT = Number(process.env.SEED_LOCATIONS ?? 500);
const REGIONS: Record<string, string> = {
  CT: "Northeast", MA: "Northeast", NY: "Northeast", PA: "Northeast", NJ: "Northeast",
  IL: "Midwest", IA: "Midwest", OH: "Midwest", MI: "Midwest", MN: "Midwest", WI: "Midwest",
  NC: "Southeast", GA: "Southeast", FL: "Southeast", TN: "Southeast", VA: "Southeast",
  TX: "South", OK: "South", LA: "South", AR: "South",
  AZ: "Southwest", NM: "Southwest", NV: "Southwest",
  WA: "West", OR: "West", ID: "West", CA: "West", CO: "West", UT: "West",
};
const STATES = Object.keys(REGIONS);

async function main() {
  faker.seed(42); // same fake data every time

  console.log("Clearing old data...");
  await db.maintenanceSetting.deleteMany();
  await db.location.deleteMany();
  await db.user.deleteMany();

  await db.user.create({
    data: { email: "admin@northwind.test", passwordHash: await bcrypt.hash("password123", 10) },
  });

  console.log(`Creating ${LOCATION_COUNT} locations...`);
  const usedNames = new Set<string>();
  for (let i = 1; i <= LOCATION_COUNT; i++) {
    const city = faker.location.city();
    const state = faker.helpers.arrayElement(STATES);
    let name = `Northwind ${city}`;
    if (usedNames.has(name)) name = `${name} ${faker.helpers.arrayElement(["North", "South", "East", "West", "Central"])}`;
    if (usedNames.has(name)) name = `${name} ${i}`;
    usedNames.add(name);
    await db.location.create({
      data: {
        storeNumber: `NW-${String(i).padStart(4, "0")}`,
        name,
        address: faker.location.streetAddress(),
        city,
        state,
        region: REGIONS[state],
      },
    });
  }

  const locations = await db.location.findMany({ select: { id: true } });
  const perLocation = VARIANTS.length * MILEAGE_GROUPS.length * INTERVALS.length;
  console.log(`Creating ${perLocation} maintenance configs per location (${perLocation * locations.length} total)...`);
  for (const [n, loc] of locations.entries()) {
    const rows = [];
    for (const v of VARIANTS)
      for (const g of MILEAGE_GROUPS)
        for (const interval of INTERVALS)
          rows.push({
            locationId: loc.id, variant: v.id, mileageGroup: g.id, intervalMiles: interval,
            ...defaultSetting(v.id, g.id, interval),
          });
    await db.maintenanceSetting.createMany({ data: rows });
    if ((n + 1) % 50 === 0) console.log(`  ${n + 1}/${locations.length} locations`);
  }
  console.log("Done. Log in as admin@northwind.test / password123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
