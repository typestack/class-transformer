import { Expose, instanceToPlain } from "../../src/index";

describe("version bounds of zero", () => {
  class Model {
    @Expose({ since: 0 })
    a = 1;
    @Expose({ until: 0 })
    b = 2;
  }
  it("excludes since 0 at version -1", () => {
    expect(instanceToPlain(new Model(), { version: -1, excludeExtraneousValues: true })).toEqual({ b: 2 });
  });
  it("excludes until 0 at version 1", () => {
    expect(instanceToPlain(new Model(), { version: 1, excludeExtraneousValues: true })).toEqual({ a: 1 });
  });
});
