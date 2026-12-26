import { Transform, instanceToPlain } from "../../src/index";
import { defaultMetadataStorage } from "../../src/storage";

describe("metadata storage clear", () => {
  it("should also clear transform metadata", () => {
    class Model {
      @Transform(({ value }) => value * 2)
      count = 2;
    }
    expect(instanceToPlain(new Model())).toEqual({ count: 4 });
    defaultMetadataStorage.clear();
    expect(instanceToPlain(new Model())).toEqual({ count: 2 });
  });
});
