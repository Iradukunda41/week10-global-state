import { describe, it, expect } from "vitest";
import reducer, {
  totalBudgetSet, selectSpent, selectRemaining, selectIsOverBudget, selectBudgetSummary,
} from "./budgetSlice";
import itinerary, { activityAdded } from "../itinerary/itinerarySlice";

const stateWith = (total, costs) => {
  let it = itinerary(undefined, { type: "@@init" });
  costs.forEach((cost, i) => {
    it = itinerary(it, activityAdded({ dayId: "day-1", destinationId: "d", destinationName: "D", name: `a${i}`, cost }));
  });
  return { itinerary: it, budget: reducer(undefined, totalBudgetSet(total)) };
};

describe("budget", () => {
  it("totalBudgetSet never goes negative", () => {
    expect(reducer(undefined, totalBudgetSet(-5)).total).toBe(0);
  });

  it("derives spent and remaining", () => {
    const s = stateWith(100000, [30000, 20000]);
    expect(selectSpent(s)).toBe(50000);
    expect(selectRemaining(s)).toBe(50000);
  });

  it("selectIsOverBudget is false within budget and true above it", () => {
    expect(selectIsOverBudget(stateWith(100000, [100000]))).toBe(false);
    expect(selectIsOverBudget(stateWith(100000, [60000, 50000]))).toBe(true);
  });

  it("summary caps the progress percent at 100", () => {
    expect(selectBudgetSummary(stateWith(1000, [5000])).percent).toBe(100);
  });
});
