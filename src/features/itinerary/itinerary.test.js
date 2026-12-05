import { describe, it, expect } from "vitest";
import reducer, {
  initialState, activityAdded, activityRemoved, activityReordered,
  activityMovedToDay, activityNoteEdited, selectActivitiesForDay,
} from "./itinerarySlice";
import { sessionEnded } from "../../app/actions";
import { bookingSubmitted } from "../booking/bookingThunks";

const add = (state, name, dayId = "day-1", cost = 1000) =>
  reducer(state, activityAdded({ dayId, destinationId: "d", destinationName: "D", name, cost }));
const deepFreeze = (o) => {
  Object.values(o).forEach((v) => typeof v === "object" && v && deepFreeze(v));
  return Object.freeze(o);
};

describe("itinerary reducer", () => {
  it("activityAdded adds an activity with an id from prepare", () => {
    const s = add(initialState, "Hike");
    expect(s.activities).toHaveLength(1);
    expect(s.activities[0].id).toBeTruthy();
    expect(s.activities[0].order).toBe(0);
  });

  it("does not mutate the previous state", () => {
    const before = deepFreeze(add(initialState, "Hike"));
    const snapshot = structuredClone(before);
    const after = reducer(before, activityAdded({ dayId: "day-1", destinationId: "d", destinationName: "D", name: "Boat", cost: 5 }));
    expect(before).toEqual(snapshot);
    expect(after).not.toBe(before);
    expect(after.activities).toHaveLength(2);
  });

  it("activityReordered swaps with the neighbour", () => {
    let s = add(initialState, "A");
    s = add(s, "B");
    const b = s.activities[1];
    s = reducer(s, activityReordered({ id: b.id, direction: -1 }));
    const names = selectActivitiesForDay({ itinerary: s }, "day-1").map((a) => a.name);
    expect(names).toEqual(["B", "A"]);
  });

  it("reorder at the edge does nothing", () => {
    const s = add(initialState, "A");
    const next = reducer(s, activityReordered({ id: s.activities[0].id, direction: -1 }));
    expect(next.activities[0].order).toBe(0);
  });

  it("activityMovedToDay changes the day and appends at the end", () => {
    let s = add(initialState, "A", "day-1");
    s = add(s, "B", "day-2");
    s = reducer(s, activityMovedToDay({ id: s.activities[0].id, dayId: "day-2" }));
    expect(selectActivitiesForDay({ itinerary: s }, "day-2").map((a) => a.name)).toEqual(["B", "A"]);
  });

  it("activityRemoved and activityNoteEdited work", () => {
    let s = add(initialState, "A");
    const id = s.activities[0].id;
    s = reducer(s, activityNoteEdited({ id, notes: "Bring a jacket" }));
    expect(s.activities[0].notes).toBe("Bring a jacket");
    s = reducer(s, activityRemoved(id));
    expect(s.activities).toHaveLength(0);
  });

  it("sessionEnded and a successful booking both clear the itinerary (extraReducers)", () => {
    const s = add(initialState, "A");
    expect(reducer(s, sessionEnded()).activities).toHaveLength(0);
    expect(reducer(s, { type: bookingSubmitted.fulfilled.type, payload: { reference: "RWX-1" } }).activities).toHaveLength(0);
  });

  it("selectActivitiesForDay is memoised for the same inputs", () => {
    const state = { itinerary: add(initialState, "A") };
    expect(selectActivitiesForDay(state, "day-1")).toBe(selectActivitiesForDay(state, "day-1"));
  });
});
