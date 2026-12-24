import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Service, UploadFile } from '../types';

export interface CartLine {
  service: Service;
  quantity: number;
}

interface CartState {
  lines: Record<number, CartLine>;
  files: UploadFile[];
}

const initialState: CartState = { lines: {}, files: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    changeQuantity(state, { payload }: PayloadAction<{ service: Service; by: number }>) {
      const { service, by } = payload;
      const quantity = (state.lines[service.id]?.quantity ?? 0) + by;
      if (quantity <= 0) delete state.lines[service.id];
      else state.lines[service.id] = { service, quantity };
    },
    addFile(state, { payload }: PayloadAction<UploadFile>) {
      state.files.push(payload);
    },
    removeFile(state, { payload }: PayloadAction<number>) {
      state.files.splice(payload, 1);
    },
    clearCart: () => initialState,
  },
});

export const { changeQuantity, addFile, removeFile, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

type WithCart = { cart: CartState };

export const selectLines = createSelector(
  (state: WithCart) => state.cart.lines,
  (lines) => Object.values(lines),
);
export const selectItemCount = createSelector(selectLines, (lines) =>
  lines.reduce((sum, line) => sum + line.quantity, 0),
);
/** An estimate for display only: the server recalculates every price itself. */
export const selectTotal = createSelector(selectLines, (lines) =>
  lines.reduce((sum, line) => sum + Number(line.service.base_price) * line.quantity, 0),
);
