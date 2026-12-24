import { NEXT_STATUS } from '../src/utils/format';
import { normalisePhone, validateCustomer } from '../src/utils/validation';

test.each([
  ['9876543210', '9876543210'],
  ['+91 98765 43210', '9876543210'],
  ['09876543210', '9876543210'],
  ['9198765432', '9198765432'],
  ['12345', null],
  ['1234567890', null],
  ['', null],
])('normalisePhone(%s) is %s', (input, expected) => {
  expect(normalisePhone(input)).toBe(expected);
});

test('reports each invalid field', () => {
  expect(validateCustomer({ name: ' ', phone: '1' })).toEqual({
    name: expect.any(String),
    phone: expect.any(String),
  });
  expect(validateCustomer({ name: 'Asha', phone: '9876543210' })).toEqual({});
});

test('finished orders have no next step', () => {
  expect(NEXT_STATUS.READY).toBe('COMPLETED');
  expect(NEXT_STATUS.COMPLETED).toBeUndefined();
  expect(NEXT_STATUS.CANCELLED).toBeUndefined();
});
