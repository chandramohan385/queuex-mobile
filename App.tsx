import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { Loading } from './src/components/ui';
import { RootNavigator } from './src/navigation/RootNavigator';
import { store } from './src/store';
import { customerSaved, staffSignedIn } from './src/store/sessionSlice';
import { ThemeProvider } from './src/theme/ThemeContext';
import { loadCustomer, loadStaff } from './src/utils/storage';

export default function App() {
  const [ready, setReady] = useState(false);

  // Restore the saved customer and staff session before showing any screen.
  useEffect(() => {
    Promise.allSettled([
      loadCustomer().then((customer) => store.dispatch(customerSaved(customer))),
      loadStaff().then((staff) => store.dispatch(staffSignedIn(staff))),
    ]).then(() => setReady(true));
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          {ready ? <RootNavigator /> : <Loading label="Opening QueueX" />}
          <StatusBar style="auto" />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
