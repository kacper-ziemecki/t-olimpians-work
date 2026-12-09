// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Oskomiany (sokowirowka) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Dziewczynki chodzą po kracie, więc odległość to metryka miejska |dx| + |dy| = D.
    2. Dla dowolnego pola P: d(P, M) + d(P, A) ma tę samą parzystość co D, więc przy nieparzystym D
       odpowiedź to "niestety".
    3. Przy parzystym D idziemy z M najkrótszą drogą do A (najpierw wierszami, potem kolumnami) przez D/2
       kroków. To pole leży w prostokącie między nimi, więc wewnątrz kraty.
    Złożoność: O(1) na zapytanie.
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
    int t;
    cin >> t;
    while(t--){
        long long mx, my, ax, ay;
        cin >> mx >> my >> ax >> ay;
        long long dx = ax - mx, dy = ay - my, D = llabs(dx) + llabs(dy);
        if(D % 2){ cout << "niestety" << endl; continue; }
        long long h = D / 2;
        long long s1 = min(llabs(dx), h); // kroki wzdłuż wierszy
        long long x = mx + (dx > 0 ? s1 : -s1);
        long long s2 = h - s1;             // pozostałe kroki wzdłuż kolumn
        long long y = my + (dy > 0 ? s2 : -s2);
        cout << x << ' ' << y << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
