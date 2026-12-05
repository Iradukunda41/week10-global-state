import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Header from "./components/Header";
import DestinationBrowser from "./features/destinations/DestinationBrowser";
import ItineraryBuilder from "./features/itinerary/ItineraryBuilder";
import BudgetPanel from "./features/budget/BudgetPanel";
import Checkout from "./features/booking/Checkout";
import { selectTheme } from "./features/preferences/preferencesSlice";
import { selectActivityCount } from "./features/itinerary/itinerarySlice";
import { btnGhost } from "./components/ui";

export default function App() {
  const theme = useSelector(selectTheme);
  const count = useSelector(selectActivityCount);
  const [view, setView] = useState("plan"); // local UI state

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <>
      <Header />
      <nav className="mx-auto flex max-w-6xl gap-2 p-3" aria-label="Sections">
        <button className={btnGhost} aria-current={view === "plan"} onClick={() => setView("plan")}>Plan trip</button>
        <button className={btnGhost} aria-current={view === "checkout"} onClick={() => setView("checkout")}>Checkout ({count})</button>
      </nav>
      <main className="mx-auto max-w-6xl p-3">
        {view === "plan" ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <DestinationBrowser />
            <div className="space-y-4">
              <BudgetPanel />
              <ItineraryBuilder />
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
            <Checkout />
            <BudgetPanel />
          </div>
        )}
      </main>
    </>
  );
}
