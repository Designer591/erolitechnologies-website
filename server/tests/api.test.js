import test from "node:test";
import assert from "node:assert/strict";
import {
  enquiryCreateSchema,
  loginSchema,
  quotationCreateSchema,
  quotationUpdateSchema
} from "../src/validators/schemas.js";
import { generateReferenceCode, parseJsonArray, slugify } from "../src/utils/jsonHelpers.js";
import { appCache, CACHE_PREFIXES } from "../src/services/cacheService.js";
import { buildIndexedSearchClause } from "../src/utils/catalogQueries.js";

test("enquiryCreateSchema validates valid public enquiry and rejects short message", () => {
  const ok = enquiryCreateSchema.parse({
    name: "Erol Mbire",
    email: "eroltafs@gmail.com",
    phone: "+263 777 61 7303",
    organisation: "Harare Private Academy",
    service_name: "School Management Systems",
    enquiry_type: "school_demo",
    message: "We would like a demonstration of student and fee management."
  });
  assert.equal(ok.enquiry_type, "school_demo");
  assert.equal(ok.email, "eroltafs@gmail.com");

  assert.throws(() =>
    enquiryCreateSchema.parse({
      name: "Test",
      email: "bad-email",
      service_name: "Web",
      message: "short"
    })
  );
});

test("quotationUpdateSchema enforces positive quoted amount when status is quoted", () => {
  assert.throws(() =>
    quotationUpdateSchema.parse({
      status: "quoted",
      quoted_amount: null,
      currency: "USD"
    })
  );

  const valid = quotationUpdateSchema.parse({
    status: "quoted",
    quoted_amount: 650,
    currency: "USD",
    scope_summary: "Custom school website and admissions form",
    valid_until: "2027-01-15"
  });
  assert.equal(valid.quoted_amount, 650);
  assert.equal(valid.currency, "USD");
});

test("quotationCreateSchema and loginSchema reject invalid inputs", () => {
  assert.throws(() => loginSchema.parse({ email: "invalid", password: "123" }));
  assert.throws(() =>
    quotationCreateSchema.parse({
      name: "A",
      email: "client@example.com",
      service_name: "Website Development",
      requirements: "too short"
    })
  );
});

test("jsonHelpers slugify, parseJsonArray, and generateReferenceCode work deterministically", () => {
  assert.equal(slugify("School Management Systems!"), "school-management-systems");
  assert.deepEqual(parseJsonArray('["React","MySQL"]'), ["React", "MySQL"]);
  assert.deepEqual(parseJsonArray("not-json"), []);
  assert.match(generateReferenceCode("QT"), /^QT-\d{6}-[A-F0-9]{4}$/);
});

test("appCache caches getOrSet hits and invalidates prefixes cleanly", async () => {
  appCache.clear();
  let calls = 0;
  const loader = async () => {
    calls += 1;
    return { items: [1, 2, 3] };
  };

  const first = await appCache.getOrSet(`${CACHE_PREFIXES.SERVICES}test`, loader, 60000);
  assert.equal(first.hit, false);
  assert.equal(calls, 1);

  const second = await appCache.getOrSet(`${CACHE_PREFIXES.SERVICES}test`, loader, 60000);
  assert.equal(second.hit, true);
  assert.equal(calls, 1);

  appCache.invalidatePrefix(CACHE_PREFIXES.SERVICES);
  const third = await appCache.getOrSet(`${CACHE_PREFIXES.SERVICES}test`, loader, 60000);
  assert.equal(third.hit, false);
  assert.equal(calls, 2);
});

test("buildIndexedSearchClause creates prefix and FULLTEXT clauses safely", () => {
  assert.equal(buildIndexedSearchClause("   ", ["title"], ["title"]), null);
  const clause = buildIndexedSearchClause(
    "Harare school!",
    ["e.name", "e.organisation"],
    ["e.name", "e.message"]
  );
  assert.ok(clause.sql.includes("e.name LIKE ?"));
  assert.ok(clause.sql.includes("MATCH(e.name, e.message) AGAINST(? IN BOOLEAN MODE)"));
  assert.equal(clause.params[0], "Harare school!%");
  assert.equal(clause.params[2], "+Harare* +school*");
});
