import { createSlice } from "@reduxjs/toolkit";
import { sessionEnded } from "../../app/actions";
import { bookingSubmitted } from "./bookingThunks";

export { bookingSubmitted };

// status machine: idle -> submitting -> succeeded | failed (failed -> submitting on retry)
export const initialState = {
  step: "details", // details -> review -> confirm
  traveller: { name: "", email: "", phone: "" },
  status: "idle",
  reference: null,
  error: null,
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    travellerDetailsSaved(state, { payload }) {
      state.traveller = payload;
      state.step = "review";
    },
    checkoutStepChanged(state, { payload }) {
      state.step = payload;
      state.status = "idle";
      state.error = null;
    },
    bookingDismissed: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.pending, (state) => {
        state.status = "submitting";
        state.step = "confirm";
        state.error = null;
      })
      .addCase(bookingSubmitted.fulfilled, (state, { payload }) => {
        state.status = "succeeded";
        state.reference = payload.reference;
      })
      .addCase(bookingSubmitted.rejected, (state, { payload, error }) => {
        state.status = "failed";
        state.error = payload ?? error.message ?? "Booking failed.";
      })
      // cross-slice reaction: logout resets booking
      .addCase(sessionEnded, () => initialState);
  },
});

export const { travellerDetailsSaved, checkoutStepChanged, bookingDismissed } = bookingSlice.actions;

export const selectBookingStep = (state) => state.booking.step;
export const selectTraveller = (state) => state.booking.traveller;
export const selectBookingStatus = (state) => state.booking.status;
export const selectBookingReference = (state) => state.booking.reference;
export const selectBookingError = (state) => state.booking.error;

export default bookingSlice.reducer;
