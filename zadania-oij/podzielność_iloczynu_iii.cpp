// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podzielność Iloczynu III (pil) - XX OIJ, III etap

    Obserwacje:
    1. Niech K = p1^e1 * ... * pk^ek. Iloczyn NIE dzieli się przez K <=> dla PEWNEJ liczby
       pierwszej p | K suma wykładników v_p(A_i) po wszystkich elementach jest < e (wykładnik p w K).
    2. Ustalmy p. Jeśli p | x, to x + 1 nie dzieli się przez p, więc każdy element "zerujemy"
       (v_p = 0) kosztem 1 - i taniej się nie da. Zerujemy zachłannie elementy o największym v_p,
       aż suma spadnie do <= e - 1. Odpowiedź = minimum po wszystkich p | K.
    3. Rozkład K <= 10^18: dzielimy próbnie przez d <= 10^6. Reszta R ma już tylko czynniki
       > 10^6, a (10^6)^3 = 10^18, więc R to 1, p, p^2 albo p * q (p != q).
    4. p^2 wykrywamy pierwiastkiem. R = p * q rozkładamy NWD z elementami ciągu:
       jeśli 1 < NWD(R, A_i) < R, to R = g * (R / g) dla g = NWD(R, A_i).
    5. Jeśli żaden A_i nie rozkłada R = p * q, to każdy A_i jest względnie pierwszy z R albo
       podzielny przez R - a wtedy A_i / R < 10^18 / 10^12 = 10^6 < p, q, więc v_p = v_q = 1.
       p i q dają wtedy identyczny koszt, więc R traktujemy jak jedną liczbę pierwszą (wykładnik 1).
       To samo działa, gdy R jest liczbą pierwszą.
    6. Liczb pierwszych dzielących K jest co najwyżej 15, wartości do 10^18 - long long.
    Złożoność: O(10^6 + N * 15 * log A).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;

int val(ll x, ll p){ // wykładnik p w x
    int v = 0;
    while(x % p == 0) x /= p, v++;
    return v;
}

void solve(){
    int n;
    ll K;
    cin >> n >> K;
    vector<ll> a(n);
    for(auto &x : a) cin >> x;

    // rozkład K na (liczba pierwsza, wykładnik) - obs. 3, 4, 5
    vector<pair<ll, int>> pr;
    ll R = K;
    for(ll d = 2; d <= 1000000 && d * d <= R; d++)
        if(R % d == 0){
            int e = 0;
            while(R % d == 0) R /= d, e++;
            pr.pb({d, e});
        }
    if(R > 1){
        ll s = sqrtl(R);
        while(s * s > R) s--;
        while((s + 1) * (s + 1) <= R) s++;
        if(s * s == R) pr.pb({s, 2}); // R = p^2
        else{
            ll g = 1;
            for(ll x : a){
                ll t = gcd(R, x);
                if(t != 1 && t != R){ g = t; break; }
            }
            if(g > 1) pr.pb({g, 1}), pr.pb({R / g, 1}); // R = p * q, udało się rozłożyć
            else pr.pb({R, 1});                         // R działa jak jedna liczba pierwsza
        }
    }

    // koszt dla każdej liczby pierwszej - zachłannie od największych wykładników (obs. 2)
    ll best = LLONG_MAX;
    ll bestP = 0;
    vector<ll> bestTake; // bestTake[v] = ile elementów o wykładniku v zerujemy
    for(auto [p, e] : pr){
        vector<ll> cnt(64, 0), take(64, 0);
        ll suma = 0;
        for(ll x : a){
            int v = val(x, p);
            cnt[v]++;
            suma += v;
        }
        ll need = suma - (e - 1), cost = 0; // o tyle trzeba zmniejszyć sumę wykładników
        for(int v = 63; v >= 1 && need > 0; v--){
            take[v] = min(cnt[v], (need + v - 1) / v);
            cost += take[v];
            need -= take[v] * v;
        }
        if(cost < best) best = cost, bestP = p, bestTake = take;
    }

    // wypisujemy ciąg: wybrane elementy zmieniamy na x + 1
    cout << best << endl;
    for(int i = 0; i < n; i++){
        ll x = a[i];
        int v = val(x, bestP);
        if(v > 0 && bestTake[v] > 0) bestTake[v]--, x++;
        cout << x << " \n"[i == n - 1];
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
