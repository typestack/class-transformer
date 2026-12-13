import 'reflect-metadata';
import { instanceToInstance, instanceToPlain, plainToInstance, Expose } from '../../src/index';
import { defaultMetadataStorage } from '../../src/storage';
import { Transform, Type } from '../../src/decorators';

describe('es6 data types', () => {
  it('using Map', () => {
    defaultMetadataStorage.clear();

    class User {
      id: number;
      name: string;
      @Type(() => String)
      weapons: Map<string, string>;
    }

    const plainUser = {
      id: 1,
      name: 'Max Pain',
      weapons: {
        firstWeapon: 'knife',
        secondWeapon: 'eagle',
        thirdWeapon: 'ak-47',
      },
    };

    const weapons = new Map<string, string>();
    weapons.set('firstWeapon', 'knife');
    weapons.set('secondWeapon', 'eagle');
    weapons.set('thirdWeapon', 'ak-47');

    const user = new User();
    user.id = 1;
    user.name = 'Max Pain';
    user.weapons = weapons;

    const classedUser = plainToInstance(User, plainUser);
    expect(classedUser).toBeInstanceOf(User);
    expect(classedUser.id).toEqual(1);
    expect(classedUser.name).toEqual('Max Pain');
    expect(classedUser.weapons).toBeInstanceOf(Map);
    expect(classedUser.weapons.size).toEqual(3);
    expect(classedUser.weapons.get('firstWeapon')).toEqual('knife');
    expect(classedUser.weapons.get('secondWeapon')).toEqual('eagle');
    expect(classedUser.weapons.get('thirdWeapon')).toEqual('ak-47');

    const plainedUser = instanceToPlain(user);
    expect(plainedUser).not.toBeInstanceOf(User);
    expect(plainedUser).toEqual({
      id: 1,
      name: 'Max Pain',
      weapons: {
        firstWeapon: 'knife',
        secondWeapon: 'eagle',
        thirdWeapon: 'ak-47',
      },
    });
  });

  it.each([false, true])('applies discriminators to Map values (keepDiscriminatorProperty: %s)', keep => {
    defaultMetadataStorage.clear();

    class Shape {}

    class Circle extends Shape {
      radius: number;
    }

    class Rectangle extends Shape {
      width: number;
    }

    class Drawing {
      @Type(() => Shape, {
        keepDiscriminatorProperty: keep,
        discriminator: {
          property: 'kind',
          subTypes: [
            { name: 'circle', value: Circle },
            { name: 'round', value: Circle },
            { name: 'rectangle', value: Rectangle },
          ],
        },
      })
      shapes: Map<string, Shape>;
    }

    const shapes = {
      first: { kind: 'round', radius: 2 },
      second: { kind: 'rectangle', width: 3 },
    };
    const drawing = plainToInstance(Drawing, {
      shapes: { first: { ...shapes.first }, second: { ...shapes.second } },
    });

    expect(drawing.shapes).toBeInstanceOf(Map);
    expect(drawing.shapes.get('first')).toBeInstanceOf(Circle);
    expect(drawing.shapes.get('second')).toBeInstanceOf(Rectangle);
    if (keep) {
      expect(drawing.shapes.get('first')).toHaveProperty('kind', 'round');
    } else {
      expect(drawing.shapes.get('first')).not.toHaveProperty('kind');
    }

    const clone = instanceToInstance(drawing);
    expect(clone.shapes.get('first')).toBeInstanceOf(Circle);
    expect(clone.shapes.get('second')).toBeInstanceOf(Rectangle);
    expect(instanceToPlain(drawing)).toEqual({
      shapes: { ...shapes, first: { ...shapes.first, kind: keep ? 'round' : 'circle' } },
    });
    if (keep) {
      expect(drawing.shapes.get('first')).toHaveProperty('kind', 'round');
      Object.assign(drawing.shapes.get('first'), { kind: 'rectangle' });
      expect(instanceToPlain(drawing).shapes.first.kind).toBe('circle');
    }
  });

  it.each(['plainToInstance', 'instanceToInstance', 'instanceToPlain'])(
    'does not apply a value property transform to a matching Map key during %s',
    operation => {
      defaultMetadataStorage.clear();

      class Shape {
        @Transform(({ value }) => value.trim())
        label: string;
      }

      class Circle extends Shape {}

      class Drawing {
        @Type(() => Shape, {
          discriminator: { property: 'kind', subTypes: [{ name: 'circle', value: Circle }] },
        })
        shapes: Map<string, Shape>;
      }

      if (operation === 'plainToInstance') {
        const drawing = plainToInstance(Drawing, { shapes: { label: { kind: 'circle', label: ' round ' } } });
        expect(drawing.shapes.get('label')).toBeInstanceOf(Circle);
        expect(drawing.shapes.get('label').label).toBe('round');
      } else {
        const drawing = new Drawing();
        drawing.shapes = new Map([['label', Object.assign(new Circle(), { label: ' round ' })]]);
        if (operation === 'instanceToPlain') {
          expect(instanceToPlain(drawing)).toEqual({ shapes: { label: { kind: 'circle', label: 'round' } } });
        } else {
          const clone = instanceToInstance(drawing);
          expect(clone.shapes.get('label')).toBeInstanceOf(Circle);
          expect(clone.shapes.get('label').label).toBe('round');
        }
      }
    }
  );

  it('using Set', () => {
    defaultMetadataStorage.clear();

    class User {
      id: number;
      name: string;
      @Type(() => Set)
      weapons: Set<string>;
    }

    const plainUser = {
      id: 1,
      name: 'Max Pain',
      weapons: ['knife', 'eagle', 'ak-47'],
    };

    const weapons = new Set<string>();
    weapons.add('knife');
    weapons.add('eagle');
    weapons.add('ak-47');

    const user = new User();
    user.id = 1;
    user.name = 'Max Pain';
    user.weapons = weapons;

    const classedUser = plainToInstance(User, plainUser);
    expect(classedUser).toBeInstanceOf(User);
    expect(classedUser.id).toEqual(1);
    expect(classedUser.name).toEqual('Max Pain');
    expect(classedUser.weapons).toBeInstanceOf(Set);
    expect(classedUser.weapons.size).toEqual(3);
    expect(classedUser.weapons.has('knife')).toBeTruthy();
    expect(classedUser.weapons.has('eagle')).toBeTruthy();
    expect(classedUser.weapons.has('ak-47')).toBeTruthy();

    const plainedUser = instanceToPlain(user);
    expect(plainedUser).not.toBeInstanceOf(User);
    expect(plainedUser).toEqual({
      id: 1,
      name: 'Max Pain',
      weapons: ['knife', 'eagle', 'ak-47'],
    });
  });

  it('using Map with objects', () => {
    defaultMetadataStorage.clear();

    class Weapon {
      constructor(public model: string, public range: number) {}
    }

    class User {
      id: number;
      name: string;
      @Type(() => Weapon)
      weapons: Map<string, Weapon>;
    }

    const plainUser = {
      id: 1,
      name: 'Max Pain',
      weapons: {
        firstWeapon: {
          model: 'knife',
          range: 1,
        },
        secondWeapon: {
          model: 'eagle',
          range: 200,
        },
        thirdWeapon: {
          model: 'ak-47',
          range: 800,
        },
      },
    };

    const weapons = new Map<string, Weapon>();
    weapons.set('firstWeapon', new Weapon('knife', 1));
    weapons.set('secondWeapon', new Weapon('eagle', 200));
    weapons.set('thirdWeapon', new Weapon('ak-47', 800));

    const user = new User();
    user.id = 1;
    user.name = 'Max Pain';
    user.weapons = weapons;

    const classedUser = plainToInstance(User, plainUser);
    expect(classedUser).toBeInstanceOf(User);
    expect(classedUser.id).toEqual(1);
    expect(classedUser.name).toEqual('Max Pain');
    expect(classedUser.weapons).toBeInstanceOf(Map);
    expect(classedUser.weapons.size).toEqual(3);
    expect(classedUser.weapons.get('firstWeapon')).toBeInstanceOf(Weapon);
    expect(classedUser.weapons.get('firstWeapon')).toEqual({
      model: 'knife',
      range: 1,
    });
    expect(classedUser.weapons.get('secondWeapon')).toBeInstanceOf(Weapon);
    expect(classedUser.weapons.get('secondWeapon')).toEqual({
      model: 'eagle',
      range: 200,
    });
    expect(classedUser.weapons.get('thirdWeapon')).toBeInstanceOf(Weapon);
    expect(classedUser.weapons.get('thirdWeapon')).toEqual({
      model: 'ak-47',
      range: 800,
    });

    const plainedUser = instanceToPlain(user);
    expect(plainedUser).not.toBeInstanceOf(User);
    expect(plainedUser).toEqual({
      id: 1,
      name: 'Max Pain',
      weapons: {
        firstWeapon: {
          model: 'knife',
          range: 1,
        },
        secondWeapon: {
          model: 'eagle',
          range: 200,
        },
        thirdWeapon: {
          model: 'ak-47',
          range: 800,
        },
      },
    });
  });

  it('using Set with objects', () => {
    defaultMetadataStorage.clear();

    class Weapon {
      constructor(public model: string, public range: number) {}
    }

    class User {
      id: number;
      name: string;
      @Type(() => Weapon)
      weapons: Set<Weapon>;
    }

    const plainUser = {
      id: 1,
      name: 'Max Pain',
      weapons: [
        { model: 'knife', range: 1 },
        { model: 'eagle', range: 200 },
        { model: 'ak-47', range: 800 },
      ],
    };

    const weapons = new Set<Weapon>();
    weapons.add(new Weapon('knife', 1));
    weapons.add(new Weapon('eagle', 200));
    weapons.add(new Weapon('ak-47', 800));

    const user = new User();
    user.id = 1;
    user.name = 'Max Pain';
    user.weapons = weapons;

    const classedUser = plainToInstance(User, plainUser);
    expect(classedUser).toBeInstanceOf(User);
    expect(classedUser.id).toEqual(1);
    expect(classedUser.name).toEqual('Max Pain');
    expect(classedUser.weapons).toBeInstanceOf(Set);
    expect(classedUser.weapons.size).toEqual(3);
    const it = classedUser.weapons.values();
    const first = it.next().value;
    const second = it.next().value;
    const third = it.next().value;
    expect(first).toBeInstanceOf(Weapon);
    expect(first).toEqual({ model: 'knife', range: 1 });
    expect(second).toBeInstanceOf(Weapon);
    expect(second).toEqual({ model: 'eagle', range: 200 });
    expect(third).toBeInstanceOf(Weapon);
    expect(third).toEqual({ model: 'ak-47', range: 800 });

    const plainedUser = instanceToPlain(user);
    expect(plainedUser).not.toBeInstanceOf(User);
    expect(plainedUser).toEqual({
      id: 1,
      name: 'Max Pain',
      weapons: [
        { model: 'knife', range: 1 },
        { model: 'eagle', range: 200 },
        { model: 'ak-47', range: 800 },
      ],
    });
  });

  it('using Map with objects with Expose', () => {
    defaultMetadataStorage.clear();

    class Weapon {
      constructor(public model: string, public range: number) {}
    }

    class User {
      @Expose() id: number;
      @Expose() name: string;
      @Expose()
      @Type(() => Weapon)
      weapons: Map<string, Weapon>;
    }

    const plainUser = {
      id: 1,
      name: 'Max Pain',
      weapons: {
        firstWeapon: {
          model: 'knife',
          range: 1,
        },
        secondWeapon: {
          model: 'eagle',
          range: 200,
        },
        thirdWeapon: {
          model: 'ak-47',
          range: 800,
        },
      },
    };

    const weapons = new Map<string, Weapon>();
    weapons.set('firstWeapon', new Weapon('knife', 1));
    weapons.set('secondWeapon', new Weapon('eagle', 200));
    weapons.set('thirdWeapon', new Weapon('ak-47', 800));

    const user = new User();
    user.id = 1;
    user.name = 'Max Pain';
    user.weapons = weapons;
    const plainedUser = instanceToPlain(user);
    expect(plainedUser).not.toBeInstanceOf(User);
    expect(plainedUser).toEqual({
      id: 1,
      name: 'Max Pain',
      weapons: {
        firstWeapon: {
          model: 'knife',
          range: 1,
        },
        secondWeapon: {
          model: 'eagle',
          range: 200,
        },
        thirdWeapon: {
          model: 'ak-47',
          range: 800,
        },
      },
    });

    function checkPlainToClassUser(classUser: User) {
      expect(classedUser).toBeInstanceOf(User);
      expect(classedUser.id).toEqual(1);
      expect(classedUser.name).toEqual('Max Pain');
      expect(classedUser.weapons).toBeInstanceOf(Map);
      expect(classedUser.weapons.size).toEqual(3);
      expect(classedUser.weapons.get('firstWeapon')).toBeInstanceOf(Weapon);
      expect(classedUser.weapons.get('firstWeapon')).toEqual({
        model: 'knife',
        range: 1,
      });
      expect(classedUser.weapons.get('secondWeapon')).toBeInstanceOf(Weapon);
      expect(classedUser.weapons.get('secondWeapon')).toEqual({
        model: 'eagle',
        range: 200,
      });
      expect(classedUser.weapons.get('thirdWeapon')).toBeInstanceOf(Weapon);
      expect(classedUser.weapons.get('thirdWeapon')).toEqual({
        model: 'ak-47',
        range: 800,
      });
    }

    const classedUser = plainToInstance(User, plainUser, { excludeExtraneousValues: false });
    checkPlainToClassUser(classedUser);

    const classedUser2 = plainToInstance(User, plainUser, { excludeExtraneousValues: true });
    checkPlainToClassUser(classedUser2);
  });
});
