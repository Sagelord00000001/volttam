import assert from "node:assert/strict";
import test from "node:test";

import {
  BULK_DISCOUNT_MIN_BUCKETS,
  BULK_DISCOUNT_RATE,
  calculateOrder,
  formatNaira,
  paintPrice,
  unitPriceFor,
} from "@/lib/pricing";
import { buildQuoteMessage } from "@/app/components/useCart";

const item = (productId: string, qty: number) => ({
  productId,
  name: productId,
  price: "₦0", // deliberately stale: catalogue price must win
  qty,
});

test("official 20-litre bucket prices", () => {
  assert.equal(paintPrice("screeding"), 8500);
  assert.equal(paintPrice("emulsion"), 18000);
  assert.equal(paintPrice("matt"), 42000);
  assert.equal(paintPrice("satin"), 65000);
  assert.equal(formatNaira(18000), "₦18,000");
});

test("discount policy constants", () => {
  assert.equal(BULK_DISCOUNT_MIN_BUCKETS, 200);
  assert.equal(BULK_DISCOUNT_RATE, 0.2);
});

test("a single bucket is charged at the full listed price", () => {
  const pricing = calculateOrder([item("emulsion", 1)]);
  assert.equal(pricing.bucketCount, 1);
  assert.equal(pricing.subtotal, 18000);
  assert.equal(pricing.discountRate, 0);
  assert.equal(pricing.discountAmount, 0);
  assert.equal(pricing.total, 18000);
  assert.equal(pricing.qualifiesForBulkDiscount, false);
});

test("199 buckets do not qualify", () => {
  const pricing = calculateOrder([item("emulsion", 199)]);
  assert.equal(pricing.bucketCount, 199);
  assert.equal(pricing.subtotal, 199 * 18000);
  assert.equal(pricing.discountAmount, 0);
  assert.equal(pricing.total, 199 * 18000);
  assert.equal(pricing.qualifiesForBulkDiscount, false);
});

test("199 buckets across several products do not qualify", () => {
  const pricing = calculateOrder([
    item("screeding", 100),
    item("matt", 99),
  ]);
  assert.equal(pricing.bucketCount, 199);
  assert.equal(pricing.discountAmount, 0);
  assert.equal(pricing.total, 100 * 8500 + 99 * 42000);
});

test("exactly 200 buckets qualify for 20% off the full subtotal", () => {
  const pricing = calculateOrder([item("screeding", 200)]);
  assert.equal(pricing.bucketCount, 200);
  assert.equal(pricing.subtotal, 1_700_000);
  assert.equal(pricing.discountAmount, 340_000);
  assert.equal(pricing.total, 1_360_000);
  assert.equal(pricing.qualifiesForBulkDiscount, true);
});

test("200 buckets spread across products qualify", () => {
  const pricing = calculateOrder([
    item("screeding", 150),
    item("satin", 50),
  ]);
  assert.equal(pricing.bucketCount, 200);
  assert.equal(pricing.subtotal, 150 * 8500 + 50 * 65000);
  assert.equal(pricing.discountAmount, pricing.subtotal * 0.2);
  assert.equal(pricing.total, pricing.subtotal * 0.8);
});

test("250 buckets qualify", () => {
  const pricing = calculateOrder([item("satin", 250)]);
  assert.equal(pricing.subtotal, 16_250_000);
  assert.equal(pricing.discountAmount, 3_250_000);
  assert.equal(pricing.total, 13_000_000);
});

test("500 buckets qualify", () => {
  const pricing = calculateOrder([
    item("screeding", 125),
    item("emulsion", 125),
    item("matt", 125),
    item("satin", 125),
  ]);
  assert.equal(pricing.bucketCount, 500);
  assert.equal(pricing.subtotal, 16_687_500);
  assert.equal(pricing.discountAmount, 3_337_500);
  assert.equal(pricing.total, 13_350_000);
});

test("unit prices resolve from product ID or name, ignoring stale prices", () => {
  assert.equal(unitPriceFor({ name: "Emulsion", price: "₦16,000", productId: "emulsion" }), 18000);
  assert.equal(
    unitPriceFor({ name: "VOLTTAM Screeding Paint", price: "₦1", productId: "" }),
    8500,
  );
  assert.equal(unitPriceFor({ name: "Custom item", price: "₦7,500", productId: "" }), 7500);
});

test("WhatsApp quote messages use official prices and only show a discount when eligible", () => {
  const small = buildQuoteMessage([item("emulsion", 199)]);
  assert.match(small, /₦18,000 per 20-litre bucket/);
  assert.match(small, /Subtotal \(est\.\): ₦3,582,000/);
  assert.match(small, /Total payable: ₦3,582,000/);
  assert.match(small, /Bulk discount: none/);
  assert.doesNotMatch(small, /Bulk discount \(-20%/);

  const bulk = buildQuoteMessage([item("screeding", 200)]);
  assert.match(bulk, /200 buckets total/);
  assert.match(bulk, /Subtotal \(est\.\): ₦1,700,000/);
  assert.match(bulk, /Bulk discount \(20%, 200\+ buckets\): -₦340,000/);
  assert.match(bulk, /Total payable: ₦1,360,000/);
});
