import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidOtp, sanitizeOtpInput } from "./otp.ts";

describe("OTP helpers", () => {
  it("strips non-digit characters and truncates to 6 digits", () => {
    assert.equal(sanitizeOtpInput("482-910"), "482910");
    assert.equal(sanitizeOtpInput(" 04a82b9199 "), "048291");
    assert.equal(sanitizeOtpInput("abc"), "");
  });

  it("validates 6-digit numeric OTP codes including leading zeros", () => {
    assert.equal(isValidOtp("048291"), true);
    assert.equal(isValidOtp(" 739204 "), true);
    assert.equal(isValidOtp("12345"), false);
    assert.equal(isValidOtp("1234567"), false);
    assert.equal(isValidOtp("12345a"), false);
    assert.equal(isValidOtp(""), false);
  });
});
