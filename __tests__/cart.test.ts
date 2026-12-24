import reducer, { changeQuantity, clearCart, selectItemCount, selectTotal } from '../src/store/cartSlice';

const print = { id: 1, name: 'A4 print', category: 'PRINTING', base_price: '2.00', unit: 'per_page' };
const binding = { id: 2, name: 'Binding', category: 'FINISHING', base_price: '35.00', unit: 'per_item' };
const empty = reducer(undefined, { type: 'init' });

test('adds up quantities and string prices from the API', () => {
  let cart = reducer(empty, changeQuantity({ service: print, by: 1 }));
  cart = reducer(cart, changeQuantity({ service: print, by: 9 }));
  cart = reducer(cart, changeQuantity({ service: binding, by: 1 }));
  expect(selectItemCount({ cart })).toBe(11);
  expect(selectTotal({ cart })).toBe(55);
});

test('removes a line at zero and never goes negative', () => {
  let cart = reducer(empty, changeQuantity({ service: print, by: 1 }));
  cart = reducer(cart, changeQuantity({ service: print, by: -1 }));
  cart = reducer(cart, changeQuantity({ service: print, by: -1 }));
  expect(cart.lines).toEqual({});
});

test('clearCart empties lines and files', () => {
  const cart = reducer(empty, changeQuantity({ service: print, by: 3 }));
  expect(reducer(cart, clearCart())).toEqual(empty);
});
