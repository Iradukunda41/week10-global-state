import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";
import { currencySet, themeToggled, selectCurrency, selectTheme } from "../features/preferences/preferencesSlice";
import { btn, btnGhost, input } from "./ui";

export default function Header() {
  const { user, login, logout } = useAuth();
  const dispatch = useDispatch();
  const theme = useSelector(selectTheme);
  const currency = useSelector(selectCurrency);

  const onLogin = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    login(f.get("name"), f.get("email"));
  };

  return (
    <header className="border-b border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 p-3">
        <h1 className="text-lg font-bold text-teal-700 dark:text-teal-400">Rwanda Explorer Trips</h1>
        <div className="flex flex-wrap items-center gap-2">
          <button className={btnGhost} onClick={() => dispatch(themeToggled())} aria-pressed={theme === "dark"}>
            {theme === "dark" ? "Light" : "Dark"} theme
          </button>
          <label className="text-sm">
            <span className="sr-only">Currency</span>
            <select className={input} value={currency} onChange={(e) => dispatch(currencySet(e.target.value))}>
              <option value="RWF">RWF</option>
              <option value="USD">USD</option>
            </select>
          </label>
          {user ? (
            <>
              <span className="text-sm">Signed in as <strong>{user.name}</strong></span>
              <button className={btnGhost} onClick={logout}>Log out</button>
            </>
          ) : (
            <form onSubmit={onLogin} className="flex flex-wrap items-center gap-2">
              <label className="text-sm"><span className="sr-only">Name</span>
                <input name="name" required placeholder="Name" className={input} /></label>
              <label className="text-sm"><span className="sr-only">Email</span>
                <input name="email" type="email" required placeholder="Email" className={input} /></label>
              <button className={btn}>Log in</button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
