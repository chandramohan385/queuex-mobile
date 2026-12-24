import { NavigationContainer } from '@react-navigation/native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { ServicesScreen } from '../src/screens/ServicesScreen';
import { createStore } from '../src/store';
import { api } from '../src/store/api';

const service = { id: 1, name: 'A4 print', category: 'PRINTING', base_price: '2.00', unit: 'per_page' };

const respond = (status: number, body: unknown) =>
  jest.spyOn(globalThis, 'fetch').mockImplementation(
    async () =>
      new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  );

let store: ReturnType<typeof createStore>;

const show = () =>
  render(
    <Provider store={store}>
      <NavigationContainer>
        <ServicesScreen />
      </NavigationContainer>
    </Provider>,
  );

beforeEach(() => {
  store = createStore();
});

afterEach(() => {
  store.dispatch(api.util.resetApiState()); // stops the cache timers so Jest can exit
  jest.restoreAllMocks();
});

test('lists services and updates the total when one is added', async () => {
  respond(200, { success: true, data: [service] });
  await show();
  const add = await screen.findByLabelText('Add one A4 print');
  await fireEvent.press(add);
  await fireEvent.press(add);
  expect(screen.getByText('2 items')).toBeTruthy();
  expect(screen.getByText('₹4.00')).toBeTruthy();
});

test('shows the server message and a retry when loading fails', async () => {
  respond(500, { success: false, message: 'Failed to fetch services catalog' });
  await show();
  expect(await screen.findByText('Failed to fetch services catalog')).toBeTruthy();
  expect(screen.getByText('Try again')).toBeTruthy();
});
