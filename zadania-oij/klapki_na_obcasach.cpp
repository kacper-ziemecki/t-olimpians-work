// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Klapki na obcasach (kla) - XVI OIJ, I etap

    Obserwacje:
    1. Osoby o wzroście >= T zjeżdżają bez klapek - nie ma sensu dawać im klapek.
    2. Każda niższa osoba potrzebuje klapek z obcasem >= T - H (jej "potrzeba").
    3. Jeśli da się obsłużyć k osób, to da się obsłużyć k osób o najmniejszych potrzebach
       (zamiana osoby na taką o mniejszej potrzebie nie psuje przydziału).
    4. Zachłannie: sortujemy potrzeby i obcasy rosnąco. Idziemy po obcasach od najmniejszego:
       jeśli obcas wystarcza najmniejszej nieobsłużonej potrzebie, dajemy go tej osobie.
       Obcas za mały dla najmniejszej potrzeby nie przyda się nikomu.
    Złożoność: O(N log N + M log M).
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
    int n, m;
    cin >> n;
    vector<ll> h(n);
    for(auto &v : h) cin >> v;
    cin >> m;
    vector<ll> a(m);
    for(auto &v : a) cin >> v;
    ll t;
    cin >> t;

    int res = 0;
    vector<ll> need; // potrzeby osób niższych niż T (obs. 2)
    for(ll v : h){
        if(v >= t) res++; // obs. 1
        else need.pb(t - v);
    }
    sort(need.begin(), need.end());
    sort(a.begin(), a.end());

    int p = 0; // najmniejsza jeszcze nieobsłużona potrzeba (obs. 4)
    for(ll v : a)
        if(p < (int)need.size() && v >= need[p]) p++;
    cout << res + p << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
