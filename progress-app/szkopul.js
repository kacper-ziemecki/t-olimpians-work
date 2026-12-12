/* ══════════════════════════════════════════════════════════════════
   T-Olimpians — połączenie ucznia ze Szkopułem (przez szkopul-proxy/worker.js)

   Używają tego: liga.js (lista zrobionych zadań), liga/strona.js (wysyłanie i wyniki w konkursie).
   HASŁO nie jest nigdzie zapisywane. Wraca po nim sesja, która zostaje tylko w przeglądarce ucznia —
   tam, gdzie jego hasz („Zapamiętaj mnie” → localStorage, inaczej tylko ta karta).
   ══════════════════════════════════════════════════════════════════ */

const PROXY = "https://szkopul-proxy.kacperziemecki.workers.dev";   // to samo co SZK_DEFAULT_PROXY w zadania-oi-oij.html
const SESJA_KEY = "tol_liga_szkopul";

function sklepy(){ try{ return [localStorage, sessionStorage]; }catch(e){ return []; } }
/** { hash, session, csrf, login } tego ucznia albo null. */
export function sesjaSzkopul(hash){
  for(const s of sklepy()){
    try{
      const o = JSON.parse(s.getItem(SESJA_KEY));
      if(o && hash && o.hash === hash && o.session) return o;
    }catch(e){}
  }
  return null;
}
export function zapomnijSzkopul(){
  for(const s of sklepy()) try{ s.removeItem(SESJA_KEY); }catch(e){}
}

async function proxy(path, opts){
  let res, data = null;
  try{ res = await fetch(PROXY + path, opts); }
  catch(e){ throw new Error("Nie udało się połączyć ze Szkopułem — sprawdź internet i spróbuj ponownie."); }
  try{ data = await res.json(); }catch(e){}
  if(!res.ok || !data){
    const err = new Error((data && data.error) || "Szkopuł chwilowo nie odpowiada — spróbuj za kilka minut.");
    err.expired = !!(data && data.expired);
    throw err;
  }
  return data;
}
/** Zapytanie w imieniu zalogowanego ucznia. Błąd z polem expired = trzeba zalogować się od nowa. */
export const szkopul = (s, path, opts = {}) => proxy(path, { ...opts, headers: { "X-Szkopul-Session": s.session, "X-Szkopul-Csrf": s.csrf || "" } });

/** Loguje i zapamiętuje sesję. */
export async function zalogujSzkopul(hash, login, haslo){
  const d = await proxy("/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ login, password: haslo })
  });
  const s = { hash, session: d.session, csrf: d.csrf || "", login: d.username || login };
  zapomnijSzkopul();
  try{ (localStorage.getItem("tol_uczen_hasz") ? localStorage : sessionStorage).setItem(SESJA_KEY, JSON.stringify(s)); }catch(e){}
  return s;
}
