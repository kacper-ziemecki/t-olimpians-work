// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Najmniejsza suma (naj) - XVI OIJ, II etap

    Obserwacje:
    1. Trzeba użyć wszystkich M płytek (widać to w przykładach) do zbudowania dokładnie K liczb.
    2. Długości liczb opłaca się wyrównać: gdy dwie długości różnią się o >= 2, przeniesienie
       ostatniej cyfry dłuższej liczby na koniec krótszej nie zwiększa sumy (dłuższa traci
       >= 9 * 10^(L-2), krótsza zyskuje <= 9 * 10^(L-2)). Zatem r = M mod K liczb ma q + 1 cyfr,
       a pozostałe K - r liczb ma q cyfr, gdzie q = M div K >= 1.
    3. Cyfra w rzędzie p waży 10^p, więc najmniejsze cyfry dajemy na najwyższe rzędy. Jedyne
       ograniczenie: pierwsza cyfra liczby nie może być 0. Pierwsze cyfry to r miejsc w rzędzie q
       oraz K - r miejsc w rzędzie q - 1.
    4. Rząd q: r najmniejszych niezerowych cyfr. Rząd q - 1: min(zera, r) zer na r miejscach,
       które nie są pierwszymi cyframi, a na resztę z K miejsc - najmniejsze niezerowe cyfry.
       Niższe rzędy: po K najmniejszych pozostałych cyfr (zera też).
    5. Wynik <= 10^18, więc liczby mają <= 19 cyfr i wagi 10^p mieszczą się w long long.
    Złożoność: O(M + 10 * q).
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

ll cnt[10]; // ile zostało płytek z daną cyfrą

// zabiera k najmniejszych cyfr >= from i zwraca ich sumę
ll take(ll k, int from){
    ll s = 0;
    for(int d = from; d <= 9 && k > 0; d++){
        ll x = min(k, cnt[d]);
        cnt[d] -= x, k -= x, s += x * d;
    }
    return s;
}

ll pw10(ll p){
    ll x = 1;
    while(p--) x *= 10;
    return x;
}

void solve(){
    string s;
    ll k;
    cin >> s >> k;
    for(char c : s) cnt[c - '0']++;
    ll m = s.size(), q = m / k, r = m % k; // obs. 2

    ll res = 0;
    if(r > 0) res += take(r, 1) * pw10(q); // rząd q: same pierwsze cyfry, bez zer
    ll z = min(cnt[0], r);                 // zera na miejscach niepierwszych w rzędzie q - 1
    cnt[0] -= z;
    res += take(k - z, 1) * pw10(q - 1);
    for(ll p = q - 2; p >= 0; p--) res += take(k, 0) * pw10(p); // niższe rzędy (obs. 4)
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
