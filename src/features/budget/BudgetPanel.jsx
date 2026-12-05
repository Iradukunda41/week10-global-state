import { useDispatch, useSelector } from "react-redux";
import { selectBudgetSummary, totalBudgetSet } from "./budgetSlice";
import { selectCurrency, selectMoneyFormatter } from "../preferences/preferencesSlice";
import { USD_RATE } from "../../lib/money";
import { card, input } from "../../components/ui";

export default function BudgetPanel() {
  const dispatch = useDispatch();
  const { total, spent, remaining, isOver, percent } = useSelector(selectBudgetSummary);
  const fmt = useSelector(selectMoneyFormatter);
  const currency = useSelector(selectCurrency);

  return (
    <section className={card} aria-labelledby="bud-h">
      <h2 id="bud-h" className="mb-2 text-xl font-semibold">Budget</h2>
      <label className="text-sm">Total budget (RWF)
        <input className={input} type="number" min="0" step="10000" value={total}
          onChange={(e) => dispatch(totalBudgetSet(e.target.value))} />
      </label>
      <dl className="my-3 grid grid-cols-3 gap-2 text-sm">
        <div><dt className="text-stone-500">Total</dt><dd>{fmt(total)}</dd></div>
        <div><dt className="text-stone-500">Spent</dt><dd>{fmt(spent)}</dd></div>
        <div><dt className="text-stone-500">Remaining</dt><dd className={isOver ? "font-semibold text-red-600" : ""}>{fmt(remaining)}</dd></div>
      </dl>
      <div role="progressbar" aria-label="Budget used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
        className="h-3 overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
        <div className={`h-full ${isOver ? "bg-red-600" : "bg-teal-600"}`} style={{ width: `${percent}%` }} />
      </div>
      {isOver && <p role="alert" className="mt-2 text-sm font-medium text-red-600">Over budget by {fmt(-remaining)}. Remove an activity or raise the budget.</p>}
      {currency === "USD" && <p className="mt-2 text-xs text-stone-500">Demo rate: 1 USD = {USD_RATE} RWF</p>}
    </section>
  );
}
