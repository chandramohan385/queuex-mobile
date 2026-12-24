# QueueX Mobile

A React Native app for a print shop. Customers order prints from their phone and watch the ticket move through the queue; staff run the counter from the same app. It uses the [QueueX](https://github.com/chandramohan385/queueX) REST API.

| Choose services | Place the order | Track it live |
| :---: | :---: | :---: |
| <img src="docs/services.jpg" width="220" alt="Service list with prices and quantity buttons"> | <img src="docs/checkout.jpg" width="220" alt="Order summary and customer details form"> | <img src="docs/ticket.jpg" width="220" alt="Ticket PX-003 marked ready to collect"> |

## Features

- Order several services, with a running total
- Attach PDFs or images up to 10 MB
- Live ticket status over Server-Sent Events, with a local notification when the order is ready
- Order history for the last 30 days
- Staff sign-in and a live queue with one-tap status changes
- Light and dark themes that follow the phone

## Stack

React Native (Expo), TypeScript, Redux Toolkit with RTK Query, React Navigation, Context API, AsyncStorage, SecureStore, Jest and React Native Testing Library.

## Run it

```bash
npm install
npm start
```

Scan the QR code with Expo Go. To use another server, copy `.env.example` to `.env` and change `EXPO_PUBLIC_API_URL`. A phone cannot reach your computer's `localhost`, so use its network address, such as `http://192.168.1.5:5000`.

```bash
npm test
npm run typecheck
```

## How it is organised

| Path | What it holds |
| --- | --- |
| `src/store/api.ts` | Every API call, caching, and sign-out when a token is rejected |
| `src/store/cartSlice.ts` | Cart state and totals |
| `src/hooks/useOrderStream.ts` | Live updates that patch or refresh the cache |
| `src/theme/ThemeContext.tsx` | Colours shared through Context |
| `src/utils/storage.ts` | Saved customer details and staff session |
| `src/screens`, `src/navigation` | Screens, tabs and stack |

## Design decisions

- **Prices are only an estimate in the app.** The server works out the real total, so a modified app cannot change what is charged.
- **The staff token is kept in SecureStore**, not AsyncStorage, because AsyncStorage is not encrypted.
- **Redux holds data that changes and is shared; Context holds the theme**, which rarely changes.

## Limits

- Notifications are raised by the app while it is running. There are no remote push notifications.
- Payment is at the counter.
