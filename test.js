const assert = require("node:assert");
const { describe, it } = require("node:test");
const rateLimitPolicy = require("./index.js");

describe("Format", () => {
  it("Formats example values from Specification", () => {
    assert.deepStrictEqual(
      rateLimitPolicy.format(
        [
          {
            identifier: "burst",
            quota: 100,
            window: 60
          },
          {
            identifier: "daily",
            quota: 1000,
            window: 84600
          }
        ]
      ),
      '"burst";q=100;w=60,"daily";q=1000;w=84600'
    );

    assert.deepStrictEqual(
      rateLimitPolicy.format(
        [
          {
            identifier: "default",
            quota: 100,
            window: 10
          }
        ]
      ),
      '"default";q=100;w=10'
    );

    assert.deepStrictEqual(
      rateLimitPolicy.format(
        [
          {
            identifier: "peruser",
            quota: 65535,
            quotaUnits: "content-bytes",
            window: 10,
            partitionKey: ":sdfjLJUOUH==:"
          }
        ]
      ),
      '"peruser";q=65535;qu="content-bytes";w=10;pk=:sdfjLJUOUH==:'
    );

  });

  it("Formats Vendor Prefixed Parameters", () => {
    assert.deepStrictEqual(
      rateLimitPolicy.format(
        [
          {
            identifier: "peruser",
            quota: 65535,
            quotaUnits: "content-bytes",
            window: 10,
            acmePolicy: "thing"
          }
        ]
      ),
      '"peruser";q=65535;qu="content-bytes";w=10;acme-policy=thing'
    );

  });
});

describe("Parse", () => {
  it("Parses example values from Specification", () => {
    assert.deepStrictEqual(
      rateLimitPolicy.parse('"burst";q=100;w=60,"daily";q=1000;w=86400'),
      [
        {
          identifier: "burst",
          quota: 100,
          window: 60
        },
        {
          identifier: "daily",
          quota: 1000,
          window: 86400
        }
      ]
    );

    assert.deepStrictEqual(
      rateLimitPolicy.parse('"default";q=100;w=10'), [
        {
          identifier: "default",
          quota: 100,
          window: 10
        }
      ]
    );

    assert.deepStrictEqual(
      rateLimitPolicy.parse('"peruser";q=65535;qu="content-bytes";w=10;pk=:sdfjLJUOUH==:'), [
        {
          identifier: "peruser",
          quota: 65535,
          quotaUnits: "content-bytes",
          window: 10,
          partitionKey: ":sdfjLJUOUH==:"
        }
      ]
    );

  });

  it("Does not Parse Invalid RateLimit-Policy Values", () => {
    assert.throws(
      () => { rateLimitPolicy.parse('"default";w=10'); },
      {
        name: "TypeError",
        message: "Invalid RateLimit-Policy: Missing required Quota Value"
      }
    );

    assert.throws(
      () => { rateLimitPolicy.parse(10); },
      {
        name: "TypeError",
        message: "Invalid RateLimit-Policy: '10' is not a string"
      }
    );

  });

  it("Parses Vendor Specific Prefixes", () => {
    assert.deepStrictEqual(
      rateLimitPolicy.parse('"peruser";q=65535;qu="content-bytes";w=10;acme-policy=thing'), [
        {
          identifier: "peruser",
          quota: 65535,
          quotaUnits: "content-bytes",
          window: 10,
          acmePolicy: "thing"
        }
      ]
    );

  });
});

describe("Test", () => {
  it("Fails tests for invalid parses", () => {
    assert.equal(rateLimitPolicy.test(10), false);
    assert.equal(rateLimitPolicy.test('"peruser";w=10'), false);
  });

  it("Succeeds tests for valid parses", () => {
    assert.equal(rateLimitPolicy.test('"default";q=100;w=10'), true);
    assert.equal(rateLimitPolicy.test('"burst";q=100;w=60,"daily";q=1000;w=86400'), true);
  });
});
