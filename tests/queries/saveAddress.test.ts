import * as fs from 'fs';
import { parse } from 'graphql';
import addressesTable from '../../data/addresses.json';
import { executor } from '../exectuor';

jest.mock('fs', () => {
  const actual = jest.requireActual<typeof import('fs')>('fs');
  return {
    ...actual,
    writeFileSync: jest.fn(),
  };
});

const addresses = (addressesTable as any) ?? {};

describe('saveAddress resolver', () => {
  beforeEach(() => {
    for (const key of Object.keys(addresses || {})) delete addresses[key];
    (fs.writeFileSync as unknown as jest.Mock).mockClear();
  });

  test('it responds with a valid response when a valid request is made', async () => {
    const mutation = `
      mutation SaveAddress($username: String!, $address: AddressInput!) {
        saveAddress(username: $username, address: $address) {
          street
          city
          zipcode
          state
        }
      }
    `;

    const address = {
      street: '1254 Omega Street',
      city: 'Wonka',
      zipcode: '12342',
      state: 'NC',
    };

    const variables = {
      username: 'Prepika',
      address,
    };

    const result = await executor({
      document: parse(mutation),
      variables,
    });

    expect(result).toMatchObject({
      data: {
        saveAddress: address,
      },
      metadata: {
        requestId: expect.any(String),
      },
    });

    expect(addresses.Prepika).toEqual(variables.address);

    expect(fs.writeFileSync).toHaveBeenCalledTimes(1);

    const [, jsonWritten, encoding] = (fs.writeFileSync as unknown as jest.Mock).mock.calls[0];

    expect(encoding).toBe('utf-8');

    expect(JSON.parse(String(jsonWritten))).toMatchObject({
      [variables.username]: variables.address,
    });
  });

  test('it responds with an error message when username already has address saved', async () => {
    addresses.Prepika = {
      street: '1 Old St',
      city: 'Oldtown',
      zipcode: '00000',
      state: 'NC',
    };

    const mutation = `
      mutation {
        saveAddress(
          username: "Prepika"
          address: { street: "1254 Omega Street", city: "Wonka", zipcode: "12342", state: "NC" }
        ) {
          street
          city
          zipcode
          state
        }
      }
    `;

    const result = await executor({
      document: parse(mutation),
    });

    expect(result).toMatchObject({
      errors: [
        {
          message: 'Username already has address saved',
        },
      ],
      metadata: {
        requestId: expect.any(String),
      },
    });

    expect(fs.writeFileSync).not.toHaveBeenCalled();

    expect(addresses.Prepika).toEqual({
      street: '1 Old St',
      city: 'Oldtown',
      zipcode: '00000',
      state: 'NC',
    });
  });

  test('it shows graphql validation error when required arguments are missing', async () => {
    const mutationMissingUsername = `
      mutation {
        saveAddress(address: { street: "1254 Omega Street", city: "Wonka", zipcode: "12342", state: "NC" }) {
          street
        }
      }
    `;

    const result = await executor({
      document: parse(mutationMissingUsername),
    });

    expect(result).toMatchObject({
      errors: expect.any(Array),
    });

    const msg = (result as any).errors?.[0]?.message ?? '';
    expect(msg).toEqual(expect.stringContaining('username'));

    expect(fs.writeFileSync).not.toHaveBeenCalled();
  });

  test('it responds only with the "street" field when the selection set contains just the "street" field, as opposed to all address fields', async () => {
    const mutation = `
      mutation SaveAddress($username: String!, $address: AddressInput!) {
        saveAddress(username: $username, address: $address) {
          street
        }
      }
    `;

    const address = {
      street: '1254 Omega Street',
      city: 'Wonka',
      zipcode: '12342',
      state: 'NC',
    };

    const variables = {
      username: 'Prepika',
      address,
    };

    const result = await executor({
      document: parse(mutation),
      variables,
    });

    expect(result).toMatchObject({
      data: {
        saveAddress: {
          street: '1254 Omega Street',
        },
      },
      metadata: {
        requestId: expect.any(String),
      },
    });

    const payload = (result as any).data?.saveAddress ?? {};
    expect(Object.keys(payload)).toEqual(['street']);
  });

  test('it responds with an error message when the address input argument is incomplete', async () => {
    const mutation = `
    mutation {
      saveAddress(
        username: "Prepika"
        address: {
          street: "1254 Omega Street"
          city: "Wonka"
        }
      ) {
        street
        city
        zipcode
        state
      }
    }
  `;

    const result = await executor({
      document: parse(mutation),
    });

    expect(result).toMatchObject({
      errors: [
        {
          message: expect.stringContaining('Incomplete address provided to saveAddress resolver'),
        },
      ],
      metadata: {
        requestId: expect.any(String),
      },
    });

    expect(fs.writeFileSync).not.toHaveBeenCalled();

    expect(addresses.Prepika).toBeUndefined();
  });

  test('it responds with an error message when the username input argument contains only spaces', async () => {
    const mutation = `
    mutation {
      saveAddress(
        username: "       ",
        address: {
          street: "1 Old St",
          city: "Oldtown",
          zipcode: "00000",
          state: "NC",
        }
      ) {
        street
        city
        zipcode
        state
      }
    }
  `;

    const result = await executor({
      document: parse(mutation),
    });

    expect(result).toMatchObject({
      errors: [
        {
          message: expect.stringContaining('Incomplete username provided to saveAddress resolver'),
        },
      ],
      metadata: {
        requestId: expect.any(String),
      },
    });

    expect(fs.writeFileSync).not.toHaveBeenCalled();

    expect(addresses.Prepika).toBeUndefined();
  });
});
