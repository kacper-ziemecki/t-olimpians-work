// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Problem Collatza (col) - XVII OIJ, I etap (zadanie otwarte)

    Obserwacje:
    1. Niech d(x) = liczba kroków od x do 1 (ciąg ma wtedy d(x) + 1 wyrazów).
       Szukamy N <= 10^18 z d(N) = M - 1.
    2. d(2x) = d(x) + 1 (z 2x od razu przechodzimy do x). Liczba x z d(x) = k <= M - 1 daje więc
       odpowiedź N = x * 2^(M - 1 - k), o ile ta liczba nie przekroczy 10^18.
    3. Każdy wyraz y na trajektorii liczby z ma d(y) = d(z) - (pozycja y w ciągu). Jedna długa
       trajektoria daje więc od razu liczby dla bardzo wielu wartości d (razem z obs. 2).
    4. Liczby z d ~ 1800 poniżej 10^18 są ekstremalnie rzadkie - zachłanne przeszukiwanie (np. beam
       search wstecz od 1) ich nie znajduje. Są jednak znane rekordy opóźnienia (OEIS A006877):
       19536224150271 (1585 kroków) i 100759293214567 (1820 kroków). Sprawdzone offline (BigInt):
       ich trajektorie + mnożenie przez 2 dają liczbę <= 10^18 dla KAŻDEGO M od 1 do 1800.
    5. Wyrazy tych dwóch trajektorii są < 2^62, więc wystarcza long long (sędzia Szkopułu kompiluje
       32-bitowo, więc __int128 nie jest dostępny).
    Z kandydatów wypisujemy najmniejszego. Złożoność: O(długość trajektorii * 60).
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

const ll LIM = 1000000000000000000LL;                     // 10^18
const ll ZIARNA[] = {19536224150271LL, 100759293214567LL}; // rekordy opóźnienia (obs. 4)

void solve(){
    int m;
    cin >> m;
    ll best = -1;
    for(ll z : ZIARNA){
        vector<ll> t = {z}; // trajektoria ziarna aż do 1 (wartości < 2^62, obs. 5)
        while(t.back() != 1) t.pb(t.back() % 2 == 1 ? 3 * t.back() + 1 : t.back() / 2);
        int dz = t.size() - 1; // d(z)
        for(int i = 0; i <= dz; i++){
            int d = dz - i; // d(t[i]) (obs. 3)
            if(t[i] > LIM || d > m - 1) continue;
            ll x = t[i];
            int ile = m - 1 - d; // tyle razy trzeba podwoić (obs. 2); x <= 10^18, więc 2x się mieści
            while(ile > 0 && x <= LIM){ x *= 2; ile--; }
            if(ile == 0 && x <= LIM && (best == -1 || x < best)) best = x;
        }
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
