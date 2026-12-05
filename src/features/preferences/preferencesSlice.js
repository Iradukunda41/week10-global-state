import { createSlice, createSelector } from "@reduxjs/toolkit";
import { formatMoney } from "../../lib/money";

export const initialState = { theme: "light", currency: "RWF" };

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    themeToggled(state) {
      state.theme = state.theme === "light" ? "dark" : "light";
    },
    currencySet(state, { payload }) {
      state.currency = payload;
    },
  },
});

export const { themeToggled, currencySet } = preferencesSlice.actions;

export const selectTheme = (state) => state.preferences.theme;
export const selectCurrency = (state) => state.preferences.currency;
// Memoised formatter: same function reference until the currency changes
export const selectMoneyFormatter = createSelector(
  [selectCurrency],
  (currency) => (amountRwf) => formatMoney(amountRwf, currency)
);

export default preferencesSlice.reducer;
