import { createSlice, createSelector } from "@reduxjs/toolkit";
import { selectAllActivities } from "../itinerary/itinerarySlice";

export const initialState = { total: 1000000 }; // RWF

const budgetSlice = createSlice({
  name: "budget",
  initialState,
  reducers: {
    totalBudgetSet(state, { payload }) {
      state.total = Math.max(0, Number(payload) || 0);
    },
  },
});

export const { totalBudgetSet } = budgetSlice.actions;

// Derived values are NOT stored: they are computed by memoised selectors.
export const selectBudgetTotal = (state) => state.budget.total;
export const selectSpent = createSelector([selectAllActivities], (acts) =>
  acts.reduce((sum, a) => sum + a.cost, 0)
);
export const selectRemaining = createSelector(
  [selectBudgetTotal, selectSpent],
  (total, spent) => total - spent
);
export const selectIsOverBudget = createSelector([selectRemaining], (remaining) => remaining < 0);
export const selectBudgetSummary = createSelector(
  [selectBudgetTotal, selectSpent, selectRemaining, selectIsOverBudget],
  (total, spent, remaining, isOver) => ({
    total, spent, remaining, isOver,
    percent: total > 0 ? Math.min(100, Math.round((spent / total) * 100)) : spent > 0 ? 100 : 0,
  })
);

export default budgetSlice.reducer;
