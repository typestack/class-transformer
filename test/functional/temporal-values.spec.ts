import { instanceToPlain, plainToInstance } from "../../src/index";

describe("Temporal values", () => {
  class Model { when: any; }
  const temporal = { [Symbol.toStringTag]: "Temporal.PlainDate", toString: () => "2026-01-01" };
  it("passes Temporal-like values through instanceToPlain", () => {
    const m = new Model(); m.when = temporal;
    expect(instanceToPlain(m).when).toBe(temporal);
  });
  it("passes Temporal-like values through plainToInstance", () => {
    expect(plainToInstance(Model, { when: temporal }).when).toBe(temporal);
  });
});
