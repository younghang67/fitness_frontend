import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateUsNavyBodyFat,
  cmToInches,
  evaluateUsNavyBodyFat,
  getBodyFatCategoryMeta,
} from "./body-fat.ts";

describe("U.S. Navy body fat calculation", () => {
  it("converts centimeters to inches via cm / 2.54", () => {
    assert.equal(cmToInches(25.4), 10);
    assert.ok(Math.abs(cmToInches(180) - 70.8661417) < 1e-6);
  });

  it("calculates body fat percentage for men from cm measurements", () => {
    // height=180cm (70.8661in), neck=38.5cm (15.1575in), waist=82cm (32.2835in)
    // 86.010 * log10(17.1260) - 70.041 * log10(70.8661) + 36.76 = 13.26 -> 13.3
    const result = evaluateUsNavyBodyFat({
      gender: "male",
      heightCm: 180,
      neckCm: 38.5,
      waistCm: 82,
    });

    assert.equal(result.ok, true);
    assert.equal(result.bodyFatPercentage, 13.3);
    assert.equal(result.category.key, "athletes");
    assert.equal(result.inches.hipIn, null);
    assert.ok(Math.abs(result.inches.heightIn - 180 / 2.54) < 1e-9);
    assert.ok(Math.abs(result.inches.neckIn - 38.5 / 2.54) < 1e-9);
    assert.ok(Math.abs(result.inches.waistIn - 82 / 2.54) < 1e-9);
  });

  it("ignores hip circumference for men", () => {
    const withoutHip = calculateUsNavyBodyFat({
      gender: "male",
      heightCm: 178,
      neckCm: 38,
      waistCm: 90,
    });
    const withHip = calculateUsNavyBodyFat({
      gender: "male",
      heightCm: 178,
      neckCm: 38,
      waistCm: 90,
      hipCm: 100,
    });

    assert.equal(withoutHip, 20.3);
    assert.equal(withHip, 20.3);
  });

  it("calculates body fat percentage for women using height, neck, waist, and hip", () => {
    // Example from docs/update.md: height=175.5cm, neck=34.5cm, waist=72cm, hip=96.5cm
    // 163.205 * log10((72+96.5-34.5)/2.54) - 97.684 * log10(175.5/2.54) - 78.387 = 23.01 -> 23.0
    const result = evaluateUsNavyBodyFat({
      gender: "female",
      heightCm: 175.5,
      neckCm: 34.5,
      waistCm: 72,
      hipCm: 96.5,
    });

    assert.equal(result.ok, true);
    assert.equal(result.bodyFatPercentage, 23);
    assert.equal(result.category.key, "fitness");
    assert.ok(result.inches.hipIn !== null);
    assert.ok(Math.abs(result.inches.hipIn - 96.5 / 2.54) < 1e-9);
  });

  it("requires hip circumference for women", () => {
    const result = evaluateUsNavyBodyFat({
      gender: "female",
      heightCm: 165,
      neckCm: 33,
      waistCm: 72,
    });

    assert.equal(result.ok, false);
    assert.equal(
      calculateUsNavyBodyFat({
        gender: "female",
        heightCm: 165,
        neckCm: 33,
        waistCm: 72,
      }),
      null
    );
  });

  it("rejects impossible geometric combinations and out-of-range outputs", () => {
    const maleWaistTooSmall = evaluateUsNavyBodyFat({
      gender: "male",
      heightCm: 180,
      neckCm: 40,
      waistCm: 38,
    });
    assert.equal(maleWaistTooSmall.ok, false);

    const femaleSumTooSmall = evaluateUsNavyBodyFat({
      gender: "female",
      heightCm: 165,
      neckCm: 90,
      waistCm: 40,
      hipCm: 40,
    });
    assert.equal(femaleSumTooSmall.ok, false);

    const outOfRange = evaluateUsNavyBodyFat({
      gender: "male",
      heightCm: 200,
      neckCm: 40,
      waistCm: 41,
    });
    assert.equal(outOfRange.ok, false);
  });

  it("returns null from calculateUsNavyBodyFat when gender or measurements are missing", () => {
    assert.equal(
      calculateUsNavyBodyFat({
        gender: "non_binary",
        heightCm: 180,
        neckCm: 38,
        waistCm: 82,
      }),
      null
    );
    assert.equal(
      calculateUsNavyBodyFat({
        gender: "male",
        heightCm: 180,
        neckCm: null,
        waistCm: 82,
      }),
      null
    );
  });

  it("classifies ACE body fat categories accurately by gender", () => {
    assert.equal(getBodyFatCategoryMeta("male", 5).key, "essential");
    assert.equal(getBodyFatCategoryMeta("male", 12).key, "athletes");
    assert.equal(getBodyFatCategoryMeta("male", 16).key, "fitness");
    assert.equal(getBodyFatCategoryMeta("male", 22).key, "average");
    assert.equal(getBodyFatCategoryMeta("male", 28).key, "obese");

    assert.equal(getBodyFatCategoryMeta("female", 12).key, "essential");
    assert.equal(getBodyFatCategoryMeta("female", 18).key, "athletes");
    assert.equal(getBodyFatCategoryMeta("female", 23).key, "fitness");
    assert.equal(getBodyFatCategoryMeta("female", 28).key, "average");
    assert.equal(getBodyFatCategoryMeta("female", 35).key, "obese");
  });
});
