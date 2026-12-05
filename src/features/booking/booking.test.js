import { describe, it, expect } from "vitest";
import reducer, { initialState, travellerDetailsSaved, bookingSubmitted } from "./bookingSlice";
import { sessionEnded } from "../../app/actions";

describe("booking status machine", () => {
  it("idle -> submitting -> succeeded", () => {
    let s = reducer(initialState, travellerDetailsSaved({ name: "A", email: "a@b.rw", phone: "" }));
    expect(s.step).toBe("review");
    s = reducer(s, { type: bookingSubmitted.pending.type });
    expect(s.status).toBe("submitting");
    s = reducer(s, { type: bookingSubmitted.fulfilled.type, payload: { reference: "RWX-ABC123" } });
    expect(s.status).toBe("succeeded");
    expect(s.reference).toBe("RWX-ABC123");
  });

  it("submitting -> failed keeps the error, and logout resets everything", () => {
    let s = reducer(initialState, { type: bookingSubmitted.pending.type });
    s = reducer(s, { type: bookingSubmitted.rejected.type, payload: "busy", error: {} });
    expect(s.status).toBe("failed");
    expect(s.error).toBe("busy");
    expect(reducer(s, sessionEnded())).toEqual(initialState);
  });
});
