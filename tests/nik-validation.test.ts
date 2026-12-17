import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateNik } from "@/lib/nik";

const NOW = new Date("2026-12-17T00:00:00Z");

describe("validateNik", () => {
  it("accepts a valid male NIK born in the 1990s", () => {
    const result = validateNik("3301011701900001", NOW);
    assert.equal(result.valid, true);
    if (result.valid) {
      assert.equal(result.provinceCode, "33");
      assert.equal(result.gender, "male");
      assert.equal(result.birthDate.toISOString().slice(0, 10), "1990-01-17");
    }
  });

  it("accepts a valid female NIK (day encoded +40) born in the 1990s", () => {
    const result = validateNik("3201024302950002", NOW);
    assert.equal(result.valid, true);
    if (result.valid) {
      assert.equal(result.gender, "female");
      assert.equal(result.birthDate.toISOString().slice(0, 10), "1995-02-03");
    }
  });

  it("accepts a NIK born in the 2000s and a real leap day", () => {
    assert.equal(validateNik("5101011701050003", NOW).valid, true);
    const leap = validateNik("3301012902000005", NOW);
    assert.equal(leap.valid, true);
    if (leap.valid) {
      assert.equal(leap.birthDate.toISOString().slice(0, 10), "2000-02-29");
    }
  });

  it("normalizes separators before validating", () => {
    assert.equal(validateNik("3301 0117 0190 0001", NOW).valid, true);
  });

  it("rejects an unknown province code", () => {
    const result = validateNik("9901011701900001", NOW);
    assert.equal(result.valid, false);
    if (!result.valid) assert.match(result.error, /provinsi/i);
  });

  it("rejects zero regency/district codes", () => {
    assert.equal(validateNik("3300011701900001", NOW).valid, false);
    assert.equal(validateNik("3301001701900001", NOW).valid, false);
  });

  it("rejects impossible calendar dates", () => {
    // 30 February 1990 does not exist.
    assert.equal(validateNik("3301013002900001", NOW).valid, false);
    // 29 February 1990 was not a leap year.
    assert.equal(validateNik("3301012902900001", NOW).valid, false);
    // Month 13.
    assert.equal(validateNik("3301011713900001", NOW).valid, false);
  });

  it("rejects wrong lengths and non-numeric input", () => {
    assert.equal(validateNik("330101170190001", NOW).valid, false);
    assert.equal(validateNik("330101170190000123", NOW).valid, false);
    assert.equal(validateNik("abcdefghijklmnop", NOW).valid, false);
    assert.equal(validateNik("", NOW).valid, false);
  });

  it("rejects placeholder patterns like 1111111111111111", () => {
    const ones = validateNik("1111111111111111", NOW);
    assert.equal(ones.valid, false);
    if (!ones.valid) assert.match(ones.error, /nomor contoh/i);
    // Repeating blocks of length 2, 4, and 8.
    assert.equal(validateNik("1212121212121212", NOW).valid, false);
    assert.equal(validateNik("1234123412341234", NOW).valid, false);
    assert.equal(validateNik("1122334411223344", NOW).valid, false);
    assert.equal(validateNik("2222222222222222", NOW).valid, false);
  });

  it("rejects sequence number 0000 and future birth dates", () => {
    assert.equal(validateNik("3301011701900000", NOW).valid, false);
    // Born 31 Dec 2026, but NOW is 17 Dec 2026.
    const future = validateNik("3301013112260001", NOW);
    assert.equal(future.valid, false);
    if (!future.valid) assert.match(future.error, /masa depan/i);
  });
});
