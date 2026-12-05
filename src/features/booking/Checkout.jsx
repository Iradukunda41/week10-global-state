import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../context/AuthContext";
import {
  bookingDismissed, bookingSubmitted, checkoutStepChanged, travellerDetailsSaved,
  selectBookingError, selectBookingReference, selectBookingStatus, selectBookingStep, selectTraveller,
} from "./bookingSlice";
import { selectAllActivities } from "../itinerary/itinerarySlice";
import { selectBudgetSummary } from "../budget/budgetSlice";
import { selectMoneyFormatter } from "../preferences/preferencesSlice";
import { btn, btnGhost, card, input } from "../../components/ui";

export default function Checkout() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const step = useSelector(selectBookingStep);
  const status = useSelector(selectBookingStatus);
  const traveller = useSelector(selectTraveller);
  const reference = useSelector(selectBookingReference);
  const error = useSelector(selectBookingError);
  const activities = useSelector(selectAllActivities);
  const { spent } = useSelector(selectBudgetSummary);
  const fmt = useSelector(selectMoneyFormatter);

  const onDetails = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    dispatch(travellerDetailsSaved({ name: f.get("name"), email: f.get("email"), phone: f.get("phone") }));
  };

  const steps = ["Traveller details", "Review", "Confirm"];
  const stepIndex = ["details", "review", "confirm"].indexOf(step);

  return (
    <section aria-labelledby="co-h" className={card}>
      <h2 id="co-h" className="mb-1 text-xl font-semibold">Checkout</h2>
      <p className="mb-3 text-sm text-stone-500">Step {stepIndex + 1} of 3: {steps[stepIndex]}</p>

      {/* aria-live region announces every status change */}
      <p aria-live="polite" className="sr-only">
        {status === "submitting" && "Submitting your booking"}
        {status === "succeeded" && `Booking confirmed. Reference ${reference}`}
        {status === "failed" && `Booking failed. ${error}`}
      </p>

      {step === "details" && (
        <form onSubmit={onDetails} className="grid gap-3 sm:max-w-md">
          <label className="text-sm">Full name
            <input name="name" required className={input} defaultValue={traveller.name || user?.name || ""} /></label>
          <label className="text-sm">Email
            <input name="email" type="email" required className={input} defaultValue={traveller.email || user?.email || ""} /></label>
          <label className="text-sm">Phone (optional)
            <input name="phone" type="tel" className={input} defaultValue={traveller.phone} /></label>
          <button className={btn}>Continue to review</button>
        </form>
      )}

      {step === "review" && (
        <div className="space-y-3">
          <p className="text-sm">{traveller.name} · {traveller.email}</p>
          {activities.length === 0 ? (
            <p className="text-sm">Your itinerary is empty. Add activities before booking.</p>
          ) : (
            <ul className="list-disc pl-5 text-sm">
              {activities.map((a) => <li key={a.id}>{a.name} ({a.destinationName}): {fmt(a.cost)}</li>)}
            </ul>
          )}
          <p className="font-semibold">Total: {fmt(spent)}</p>
          <div className="flex gap-2">
            <button className={btnGhost} onClick={() => dispatch(checkoutStepChanged("details"))}>Back</button>
            <button className={btn} disabled={activities.length === 0} onClick={() => dispatch(bookingSubmitted())}>Confirm booking</button>
          </div>
        </div>
      )}

      {step === "confirm" && (
        <div className="space-y-3">
          {status === "submitting" && <p>Submitting your booking…</p>}
          {status === "failed" && (
            <div role="alert" className="space-y-2">
              <p className="text-red-600">{error}</p>
              <div className="flex gap-2">
                <button className={btn} onClick={() => dispatch(bookingSubmitted())}>Retry</button>
                <button className={btnGhost} onClick={() => dispatch(checkoutStepChanged("review"))}>Back to review</button>
              </div>
            </div>
          )}
          {status === "succeeded" && (
            <div className="space-y-2">
              <p className="font-semibold text-teal-700 dark:text-teal-400">Booking confirmed</p>
              <p>Your reference: <strong>{reference}</strong></p>
              <button className={btnGhost} onClick={() => dispatch(bookingDismissed())}>Plan another trip</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
