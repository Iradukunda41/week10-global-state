import { configureStore } from "@reduxjs/toolkit";
import itineraryReducer from "../features/itinerary/itinerarySlice";
import budgetReducer from "../features/budget/budgetSlice";
import bookingReducer from "../features/booking/bookingSlice";
import preferencesReducer from "../features/preferences/preferencesSlice";
import { loadState, saveState, throttle } from "./persist";

export const store = configureStore({
  reducer: {
    itinerary: itineraryReducer,
    budget: budgetReducer,
    booking: bookingReducer,
    preferences: preferencesReducer,
  },
  // Only these slices were saved: booking and auth are never restored.
  preloadedState: loadState(),
});

// Persist only itinerary, budget and preferences, throttled to once per second.
const persist = () => {
  const { itinerary, budget, preferences } = store.getState();
  saveState({ itinerary, budget, preferences });
};
store.subscribe(throttle(persist, 1000));
if (typeof window !== "undefined") window.addEventListener("pagehide", persist);
