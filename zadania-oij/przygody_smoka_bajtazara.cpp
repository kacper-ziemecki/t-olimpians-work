// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przygody Smoka Bajtazara (prz) - XVIII OIJ, III etap

    Obserwacje:
    1. Liczbę dzieci i podział kart wybieramy dowolnie; dziecko bez kart dostaje kartę 0.
       Dziecko z kolekcją o mex = m dostaje kartę m. Ładność R oznacza, że na tablicy są karty
       0..R-1, więc potrzebujemy dzieci z mex = 1, 2, ..., R-1 (mex = 0 da np. dziecko bez kart).
    2. Dziecko z mex = m musi mieć karty 0, 1, ..., m-1. Najtaniej dać jedno dziecko na każde m,
       z kartami dokładnie {0, ..., m-1}. Wtedy karta v jest potrzebna R - 1 - v razy (dla m = v+1..R-1).
    3. Nadmiarowe karty nie przeszkadzają: kartę v dajemy dziecku o mex różnym od v
       (dla mex > v to duplikat, dla mex < v nic nie zmienia).
    4. Zatem R jest osiągalne <=> cnt[v] >= R - 1 - v dla v = 0..R-2 <=> R <= cnt[v] + v + 1 dla każdego
       v >= 0 (dla v >= R - 1 nierówność zachodzi sama). Wynik = min po v z (cnt[v] + v + 1).
    5. Któraś z wartości 0..N nie występuje (kart jest N), więc minimum jest dla v <= N - karty > N pomijamy.
    Złożoność: O(N).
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

void solve(){
    int n;
    cin >> n;
    vector<int> cnt(n + 1, 0); // liczba kart o numerze v (tylko v <= N, obs. 5)
    for(int i = 0; i < n; i++){
        int a;
        cin >> a;
        if(a <= n) cnt[a]++;
    }
    int wynik = INT_MAX;
    for(int v = 0; v <= n; v++) wynik = min(wynik, cnt[v] + v + 1); // obs. 4
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
