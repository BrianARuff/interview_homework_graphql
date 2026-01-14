import { getAddress, saveAddress } from './address/address';
import { Address, AddressInput, Args } from './address/types';

export const resolvers = {
  Query: {
    address: (parent: any, args: Args, context: any, info: any): Address => {
      return getAddress(parent, args, context);
    },
  },
  Mutation: {
    saveAddress: (parent: any, args: AddressInput, context: any, _info: any): Address => {
      return saveAddress(parent, args, context);
    },
  },
};
