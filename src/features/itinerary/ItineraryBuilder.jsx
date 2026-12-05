import { memo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  activityMovedToDay, activityNoteEdited, activityRemoved, activityReordered,
  dayAdded, dayLabel, selectActivitiesForDay, selectDayIds,
} from "./itinerarySlice";
import { selectMoneyFormatter } from "../preferences/preferencesSlice";
import { btnGhost, card, input } from "../../components/ui";

const DaySection = memo(function DaySection({ dayId }) {
  const dispatch = useDispatch();
  const activities = useSelector((state) => selectActivitiesForDay(state, dayId));
  const days = useSelector(selectDayIds);
  const fmt = useSelector(selectMoneyFormatter);

  return (
    <section className={card} aria-labelledby={`h-${dayId}`}>
      <h3 id={`h-${dayId}`} className="mb-2 font-semibold">{dayLabel(dayId)}</h3>
      {activities.length === 0 && <p className="text-sm text-stone-500">Nothing planned. Add an activity from the destinations.</p>}
      <ul className="space-y-3">
        {activities.map((a, i) => (
          <li key={a.id} className="rounded border border-stone-200 p-2 dark:border-stone-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">{a.name} <span className="font-normal text-stone-500">· {a.destinationName} · {fmt(a.cost)}</span></span>
              <div className="flex flex-wrap gap-1">
                <button className={btnGhost} disabled={i === 0} aria-label={`Move ${a.name} up`}
                  onClick={() => dispatch(activityReordered({ id: a.id, direction: -1 }))}>↑</button>
                <button className={btnGhost} disabled={i === activities.length - 1} aria-label={`Move ${a.name} down`}
                  onClick={() => dispatch(activityReordered({ id: a.id, direction: 1 }))}>↓</button>
                <button className={btnGhost} aria-label={`Remove ${a.name}`}
                  onClick={() => dispatch(activityRemoved(a.id))}>Remove</button>
              </div>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_8rem]">
              <label className="text-xs">Notes for {a.name}
                <input className={input} value={a.notes}
                  onChange={(e) => dispatch(activityNoteEdited({ id: a.id, notes: e.target.value }))} />
              </label>
              <label className="text-xs">Move to
                <select className={input} value={a.dayId}
                  onChange={(e) => dispatch(activityMovedToDay({ id: a.id, dayId: e.target.value }))}>
                  {days.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});

export default function ItineraryBuilder() {
  const dispatch = useDispatch();
  const days = useSelector(selectDayIds);
  return (
    <section aria-labelledby="it-h" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="it-h" className="text-xl font-semibold">Itinerary</h2>
        <button className={btnGhost} onClick={() => dispatch(dayAdded())}>Add day</button>
      </div>
      {days.map((id) => <DaySection key={id} dayId={id} />)}
    </section>
  );
}
