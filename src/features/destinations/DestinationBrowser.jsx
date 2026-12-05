import { memo, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { fetchDestinations } from "../../api/destinationsApi";
import { useUrlParam } from "../../hooks/useUrlParam";
import { activityAdded, dayLabel, selectDayIds } from "../itinerary/itinerarySlice";
import { selectMoneyFormatter } from "../preferences/preferencesSlice";
import { btn, card, input } from "../../components/ui";

const DestinationCard = memo(function DestinationCard({ destination: d }) {
  const dispatch = useDispatch();
  const days = useSelector(selectDayIds);
  const fmt = useSelector(selectMoneyFormatter);
  const [chosen, setChosen] = useState(days[0]);
  const dayId = days.includes(chosen) ? chosen : days[0];

  return (
    <li className={card}>
      <h3 className="font-semibold">{d.name}</h3>
      <p className="text-xs text-stone-500 dark:text-stone-400">{d.region} province, {d.type}</p>
      <p className="my-2 text-sm">{d.description}</p>
      <label className="mb-2 block text-sm">
        Add to
        <select className={`${input} mt-1`} value={dayId} onChange={(e) => setChosen(e.target.value)}>
          {days.map((id) => <option key={id} value={id}>{dayLabel(id)}</option>)}
        </select>
      </label>
      <ul className="space-y-1">
        {d.activities.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
            <span>{a.name} <span className="text-stone-500">({fmt(a.cost)})</span></span>
            <button
              className={btn}
              aria-label={`Add ${a.name} to ${dayLabel(dayId)}`}
              onClick={() => dispatch(activityAdded({
                dayId, destinationId: d.id, destinationName: d.name, name: a.name, cost: a.cost,
              }))}
            >Add</button>
          </li>
        ))}
      </ul>
    </li>
  );
});

export default function DestinationBrowser() {
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["destinations"],
    queryFn: fetchDestinations,
  });
  const [search, setSearch] = useState(""); // local state
  const [region, setRegion] = useUrlParam("region"); // URL state
  const [type, setType] = useUrlParam("type");

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.filter(
      (d) =>
        (region === "all" || d.region === region) &&
        (type === "all" || d.type === type) &&
        (!q || d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q))
    );
  }, [data, search, region, type]);

  const regions = useMemo(() => (data ? [...new Set(data.map((d) => d.region))] : []), [data]);
  const types = useMemo(() => (data ? [...new Set(data.map((d) => d.type))] : []), [data]);

  return (
    <section aria-labelledby="dest-h">
      <h2 id="dest-h" className="mb-3 text-xl font-semibold">Destinations</h2>
      <div className="mb-3 grid gap-2 sm:grid-cols-3">
        <label className="text-sm">Search
          <input className={input} type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="text-sm">Region
          <select className={input} value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="all">All regions</option>
            {regions.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <label className="text-sm">Type
          <select className={input} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>

      {isPending && <p role="status">Loading destinations…</p>}
      {isError && (
        <div role="alert" className={card}>
          <p>{error.message}</p>
          <button className={`${btn} mt-2`} onClick={() => refetch()}>Try again</button>
        </div>
      )}
      {data && filtered.length === 0 && <p>No destinations match. Clear the search or filters.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {filtered.map((d) => <DestinationCard key={d.id} destination={d} />)}
      </ul>
    </section>
  );
}
