import { createSlice, createSelector, nanoid } from "@reduxjs/toolkit";
import { sessionEnded } from "../../app/actions";
import { bookingSubmitted } from "../booking/bookingThunks";

export const initialState = {
  days: ["day-1", "day-2", "day-3"],
  activities: [], // { id, createdAt, dayId, order, destinationId, destinationName, name, cost, notes }
};

const inDay = (state, dayId) =>
  state.activities.filter((a) => a.dayId === dayId).sort((a, b) => a.order - b.order);
const nextOrder = (state, dayId) =>
  inDay(state, dayId).reduce((max, a) => Math.max(max, a.order), -1) + 1;

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,
  reducers: {
    dayAdded(state) {
      state.days.push(`day-${state.days.length + 1}`);
    },
    activityAdded: {
      // prepare keeps the reducer pure: id and timestamp are generated here
      prepare({ dayId, destinationId, destinationName, name, cost }) {
        return {
          payload: {
            id: nanoid(),
            createdAt: new Date().toISOString(),
            dayId, destinationId, destinationName, name, cost,
            notes: "",
          },
        };
      },
      reducer(state, { payload }) {
        state.activities.push({ ...payload, order: nextOrder(state, payload.dayId) });
      },
    },
    activityRemoved(state, { payload: id }) {
      state.activities = state.activities.filter((a) => a.id !== id);
    },
    // direction: -1 = up, +1 = down (swap order with neighbour)
    activityReordered(state, { payload: { id, direction } }) {
      const target = state.activities.find((a) => a.id === id);
      if (!target) return;
      const list = inDay(state, target.dayId);
      const i = list.findIndex((a) => a.id === id);
      const neighbour = list[i + direction];
      if (!neighbour) return;
      [target.order, neighbour.order] = [neighbour.order, target.order];
    },
    activityMovedToDay(state, { payload: { id, dayId } }) {
      const target = state.activities.find((a) => a.id === id);
      if (!target || target.dayId === dayId) return;
      target.order = nextOrder(state, dayId);
      target.dayId = dayId;
    },
    activityNoteEdited(state, { payload: { id, notes } }) {
      const target = state.activities.find((a) => a.id === id);
      if (target) target.notes = notes;
    },
  },
  extraReducers: (builder) => {
    builder
      // cross-slice reaction #1: successful booking clears the itinerary
      .addCase(bookingSubmitted.fulfilled, () => initialState)
      // cross-slice reaction #2: logout clears the itinerary
      .addCase(sessionEnded, () => initialState);
  },
});

export const {
  dayAdded, activityAdded, activityRemoved,
  activityReordered, activityMovedToDay, activityNoteEdited,
} = itinerarySlice.actions;

// ---- selectors ----
export const dayLabel = (dayId) => `Day ${dayId.split("-")[1]}`;
export const selectDayIds = (state) => state.itinerary.days;
export const selectAllActivities = (state) => state.itinerary.activities;
export const selectActivityCount = (state) => state.itinerary.activities.length;

// Memoised per-day selector (sorted by order)
export const selectActivitiesForDay = createSelector(
  [selectAllActivities, (_state, dayId) => dayId],
  (activities, dayId) => {
    if (!dayId) return [];
    return activities.filter((a) => a.dayId === dayId).toSorted((a, b) => a.order - b.order);
  }
);

export default itinerarySlice.reducer;
