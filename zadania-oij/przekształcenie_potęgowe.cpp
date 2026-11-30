// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przekształcenie potęgowe (ppr) - XIX OIJ, II etap

    Obserwacje:
    1. (jak w "Przekształceniu liczby") Opłaca się mnożyć/dzielić tylko przez liczby pierwsze,
       bo ab >= a + b. Koszt zamiany A na B = suma po p z p * |e_p(A) - e_p(B)|.
    2. B jest potęgowa <=> B > 1 i wszystkie wykładniki w rozkładzie B dzielą się przez
       pewne b >= 2. Ustalamy b i każdy wykładnik e zaokrąglamy niezależnie do najbliższej
       wielokrotności b (w dół lub w górę): koszt p * min(e mod b, b - e mod b).
    3. Jeśli po zaokrągleniu wszystkie wykładniki są zerami (B = 1), trzeba dopłacić:
       albo jakiś czynnik zaokrąglić w górę zamiast w dół (+ p * (b - 2e)), albo dołożyć
       nową liczbę pierwszą q w potędze b (+ q * b, q - najmniejsza pierwsza niedzieląca A).
    4. Wykładniki w A <= 10^12 są < 40. Dla b > 80 wszystko zaokrągla się w dół, a dopłata
       rośnie z b - wystarczy sprawdzić b = 2..100.
    Złożoność: O(sqrt(A) + 100 * liczba czynników).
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

bool pierwsza(ll v){
    for(ll d = 2; d * d <= v; d++)
        if(v % d == 0) return false;
    return true;
}

void solve(){
    ll a;
    cin >> a;
    // rozkład A na czynniki pierwsze: pary (p, wykładnik)
    vector<pair<ll, ll>> f;
    ll x = a;
    for(ll p = 2; p * p <= x; p++)
        if(x % p == 0){
            ll e = 0;
            while(x % p == 0){ x /= p; e++; }
            f.pb({p, e});
        }
    if(x > 1) f.pb({x, 1});

    ll q = 2; // najmniejsza liczba pierwsza niedzieląca A
    while(!pierwsza(q) || a % q == 0) q++;

    ll best = LLONG_MAX;
    for(ll b = 2; b <= 100; b++){
        ll koszt = 0, doplata = q * b; // obs. 3
        bool niezero = false;          // czy B > 1
        for(auto [p, e] : f){
            ll r = e % b;
            koszt += p * min(r, b - r);                 // obs. 2
            if(e >= b || 2 * r >= b) niezero = true;    // wykładnik po zaokrągleniu > 0
            if(e < b) doplata = min(doplata, p * (b - 2 * e));
        }
        if(!niezero) koszt += doplata;
        best = min(best, koszt);
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
