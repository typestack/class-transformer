import 'reflect-metadata';
import { instanceToPlain, plainToInstance } from '../../src/index';
import { defaultMetadataStorage } from '../../src/storage';

describe('Objects with many keys', () => {
  it('transforms an object with tens of thousands of keys in linear time', () => {
    defaultMetadataStorage.clear();

    class TestClass {
      metadata!: Record<string, number>;
    }

    const metadata = Object.fromEntries(Array.from({ length: 80_000 }, (_, i) => [`field_${i}`, i]));

    const startedAt = Date.now();
    const instance = plainToInstance(TestClass, { metadata });
    const plain = instanceToPlain(instance);

    // Removing duplicate keys with indexOf made this take several seconds.
    expect(Date.now() - startedAt).toBeLessThan(2000);
    expect(plain).toEqual({ metadata });
  });
});
