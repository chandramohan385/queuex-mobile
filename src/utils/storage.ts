import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { StaffUser } from '../types';

export interface Customer {
  name: string;
  phone: string;
}

export interface StaffSession {
  token: string;
  user: StaffUser;
}

const CUSTOMER_KEY = 'queuex.customer';
const STAFF_KEY = 'queuex.staff';

function parse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export const loadCustomer = async () => parse<Customer>(await AsyncStorage.getItem(CUSTOMER_KEY));
export const saveCustomer = (customer: Customer) =>
  AsyncStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));

// The staff token is a credential, so it goes in the Keychain/Keystore, never AsyncStorage.
// The web preview has no secure storage, so there the session lasts until reload.
export async function loadStaff(): Promise<StaffSession | null> {
  if (Platform.OS === 'web') return null;
  return parse<StaffSession>(await SecureStore.getItemAsync(STAFF_KEY));
}
export async function saveStaff(session: StaffSession): Promise<void> {
  if (Platform.OS !== 'web') await SecureStore.setItemAsync(STAFF_KEY, JSON.stringify(session));
}
export async function clearStaff(): Promise<void> {
  if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(STAFF_KEY);
}
