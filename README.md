# Rwanda Explorer Trips

Trip-planning app: browse destinations, build a day-by-day itinerary, manage a budget and check out a simulated booking.
**Author:** Iradukunda Flora · **Live link:** https://week10-global-state-8sfu.vercel.app · 

## Run locally
```bash
npm install
npm run dev     # http://localhost:5173
npm test        # Vitest unit tests
npm run build
```

## State plan
| State | Kind | Tool | Why |
|---|---|---|---|
| Destinations list | Server | React Query | Cached, loading/error/empty states; never copied into Redux |
| Search text | Local | `useState` | Only the browser component needs it; keeps re-renders small |
| Region / type filter | URL | `useUrlParam` (`?region=&type=`) | Shareable and survives refresh |
| Active view (plan/checkout) | Local | `useState` | Only `App` uses it |
| Itinerary (days, activities, notes) | Global client | Redux `itinerary` slice | Used by the browser, builder, budget and checkout; many events |
| Total budget | Global client | Redux `budget` slice | Edited in one place, read in several |
| Spent / remaining / percent / over-budget | Derived | `createSelector` | Never stored, so they cannot go out of sync |
| Booking step, traveller, status, reference | Global client | Redux `booking` slice + `createAsyncThunk` | Async state machine; reacts to logout |
| Logged-in user | Global client (session) | Context (`AuthProvider`/`useAuth`) | Rarely changes; no DevTools history needed; not persisted |
| Theme and currency | Global client | Redux `preferences` slice | Persisted by the same store subscription and visible in DevTools |
| Card "Add to" day selector | Local | `useState` | Per-card UI detail |

## Redux data flow: "add activity to day"
```mermaid
sequenceDiagram
  participant UI as DestinationCard
  participant A as activityAdded (prepare)
  participant R as itinerary reducer
  participant S as Store
  participant Sel as selectors
  UI->>A: dispatch(activityAdded({dayId, name, cost...}))
  A->>A: prepare adds id + createdAt
  A->>R: action {type: itinerary/activityAdded, payload}
  R->>S: new immutable state (order = next in day)
  S->>Sel: selectActivitiesForDay, selectSpent, selectBudgetSummary recompute
  Sel->>UI: DaySection + BudgetPanel re-render
  S-->>S: throttled subscription saves itinerary/budget/preferences
```

## Slices
| Slice | Actions | Selectors |
|---|---|---|
| itinerary | `dayAdded`, `activityAdded`, `activityRemoved`, `activityReordered`, `activityMovedToDay`, `activityNoteEdited` | `selectDayIds`, `selectAllActivities`, `selectActivityCount`, `selectActivitiesForDay` (memo) |
| budget | `totalBudgetSet` | `selectBudgetTotal`, `selectSpent`, `selectRemaining`, `selectIsOverBudget`, `selectBudgetSummary` (all memo except total) |
| booking | `travellerDetailsSaved`, `checkoutStepChanged`, `bookingDismissed`, thunk `bookingSubmitted` | `selectBookingStep`, `selectTraveller`, `selectBookingStatus`, `selectBookingReference`, `selectBookingError` |
| preferences | `themeToggled`, `currencySet` | `selectTheme`, `selectCurrency`, `selectMoneyFormatter` (memo) |

Cross-slice `extraReducers`: itinerary reacts to `bookingSubmitted.fulfilled` and `session/ended`; booking reacts to `session/ended`.

## Checkout state machine
`idle` → (`bookingSubmitted.pending`) `submitting` → `succeeded` (reference shown, itinerary cleared by itinerary's extraReducers) or `failed` (error shown, **Retry** goes back to `submitting`). The fake API waits 500–1500 ms and fails 20% of the time. The status is announced through an `aria-live` region.

## Screenshots
**Desktop (1280 px)**
![Desktop](docs/screenshots/desktop.png)

**Mobile (360 px)**
![Mobile](docs/screenshots/mobile-360.png)

**Over budget**
![Over budget](docs/screenshots/over-budget.png)

**Booking failure (with Retry)**
![Booking failure](docs/screenshots/booking-failure.png)

**Booking success**
![Booking success](docs/screenshots/booking-success.png)

**Redux DevTools (action log, Diff, time travel)**
_Add your own screenshot here: docs/screenshots/redux-devtools.png_

## Context vs Redux: what I learned
_Write this in your own words (5–8 sentences)._

## Tests
`npm test` runs reducer and selector tests, including an immutability test and an over-budget selector test.