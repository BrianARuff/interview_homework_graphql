import fs from 'fs';
import { GraphQLError } from 'graphql';
import path from 'path';
import addressTable from '../../../data/addresses.json';
import { Address, Addresses, AddressInput, Args } from './types';

const addresses = addressTable as Addresses;

const _getAddress = (username: string): Address | null => {
  return addresses[username];
};

export const getAddress = (_: any, args: Args, context: any): Address => {
  context.logger.info('getAddress', 'Enter resolver');
  const address = _getAddress(args.username);
  if (address) {
    context.logger.info('getAddress', 'Returning address');
    return address;
  }
  context.logger.error('getAddress', 'No address found');
  throw new GraphQLError('No address found in getAddress resolver');
};

export const saveAddress = (_: any, args: AddressInput, context: any): Address => {
  context.logger.info('saveAddress', 'Enter resolver', args);

  if (addresses[args.username]) {
    context.logger.error('saveAddress', 'Username already has address saved');
    throw new GraphQLError('Username already has address saved');
  }

  const { city, state, street, zipcode } = args.address;

  if (!city || !state || !street || !zipcode) {
    context.logger.error('saveAddress', 'Incomplete address provided');
    throw new GraphQLError('Incomplete address provided to saveAddress resolver');
  }

  if (!args.username?.trim?.()) {
    context.logger.error('saveAddress', 'Incomplete username provided to saveAddress resolver');
    throw new GraphQLError('Incomplete username provided to saveAddress resolver');
  }

  if (args.address && args.username) {
    addresses[args.username] = args.address;
    fs.writeFileSync(path.join(__dirname, '../../../data/addresses.json'), JSON.stringify(addresses, null, 2), 'utf-8');

    context.logger.info('saveAddress', 'Returning address');
    return args.address;
  }

  context.logger.error('saveAddress', 'Invalid arguments provided');
  throw new GraphQLError('Invalid arguments provided to saveAddress resolver');
};
