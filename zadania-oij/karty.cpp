// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Karty (kar) - XX OIJ, III etap

    Obserwacje:
    1. Czerwone karty opłaca się zagrać przed zielonymi: obniżają koszt kolejnych kart, a zielone
       niczego nie zmieniają. Po zagraniu r czerwonych zielona karta kosztuje max(0, S - r).
    2. Przy ustalonym r bierzemy r najtańszych czerwonych i gramy je rosnąco - k-ta (od 1) kosztuje
       max(0, s_k - (k - 1)). Zamiana dwóch sąsiednich czerwonych tak, by tańsza była pierwsza,
       nie zwiększa kosztu (funkcja max(0, x) jest wypukła), a droższy zestaw kart nie pomaga.
    3. Za pozostałe dukaty kupujemy najtańsze zielone. Te o koszcie <= r są darmowe, a dla reszty
       koszt pierwszych m kart = (suma prefiksowa) - r * (liczba płatnych) - największe m szukamy
       wyszukiwaniem binarnym.
    4. Sprawdzamy każde r od 0 do liczby czerwonych; koszt czerwonych rośnie z r, więc gdy
       przekroczy D - przerywamy. Sumy do 5 * 10^14 - long long.
    Złożoność: O(N log N).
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

void solve(){
    int n;
    ll D;
    cin >> n >> D;
    vector<ll> czer, ziel;
    for(int i = 0; i < n; i++){
        char c;
        ll s;
        cin >> c >> s;
        (c == 'C' ? czer : ziel).pb(s);
    }
    sort(czer.begin(), czer.end());
    sort(ziel.begin(), ziel.end());
    int G = ziel.size();
    vector<ll> pref(G + 1, 0); // sumy prefiksowe kosztów zielonych
    for(int i = 0; i < G; i++) pref[i + 1] = pref[i] + ziel[i];

    ll kosztCzer = 0;
    int best = 0;
    for(int r = 0; r <= (int)czer.size(); r++){
        if(r > 0) kosztCzer += max(0LL, czer[r - 1] - (r - 1)); // r-ta czerwona gra po r-1 czerwonych
        if(kosztCzer > D) break;
        ll budzet = D - kosztCzer;
        int t = upper_bound(ziel.begin(), ziel.end(), (ll)r) - ziel.begin(); // darmowe zielone
        // największe m >= t, że koszt zielonych o indeksach [t, m) mieści się w budżecie (obs. 3)
        int lo = t, hi = G;
        while(lo < hi){
            int mid = (lo + hi + 1) / 2;
            if(pref[mid] - pref[t] - (ll)r * (mid - t) <= budzet) lo = mid;
            else hi = mid - 1;
        }
        best = max(best, lo);
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
