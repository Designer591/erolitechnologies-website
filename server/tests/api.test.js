import test from "node:test";
import assert from "node:assert/strict";
import {
  enquiryCreateSchema,
  loginSchema,
  quotationCreateSchema,
  quotationUpdateSchema
} from "../src/validators/schemas.js";
import { generateReferenceCode, parseJsonArray, slugify } from "../src/utils/jsonHelpers.js";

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
