import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Customer, StaffSession } from '../utils/storage';

interface SessionState {
  customer: Customer | null;
  staff: StaffSession | null;
}

const initialState: SessionState = { customer: null, staff: null };

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    customerSaved(state, { payload }: PayloadAction<Customer | null>) {
      state.customer = payload;
    },
    staffSignedIn(state, { payload }: PayloadAction<StaffSession | null>) {
      state.staff = payload;
    },
    staffSignedOut(state) {
      state.staff = null;
    },
  },
});

export const { customerSaved, staffSignedIn, staffSignedOut } = sessionSlice.actions;
export default sessionSlice.reducer;
