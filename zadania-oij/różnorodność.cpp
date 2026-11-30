// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Różnorodność (roz) - XV OIJ, II etap (sesja próbna)

    Obserwacje:
    1. Sortujemy poziomy rosnąco i przydzielamy bohaterom końcowe poziomy zachłannie,
       pamiętając ostatni użyty poziom `last`.
    2. Bohater o poziomie p bierze najmniejszy z poziomów p - 1, p, p + 1, który jest > last.
       Jeśli żaden nie jest wolny, bohater nie zwiększa liczby różnych poziomów (dublujemy dowolny).
    3. Branie najmniejszego wolnego poziomu zostawia najwięcej miejsca kolejnym (większym)
       bohaterom - standardowy argument wymiany.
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

void solve(){
    int n;
    cin >> n;
    vector<int> p(n);
    for(int &x : p) cin >> x;
    sort(p.begin(), p.end());
    long long last = LLONG_MIN;
    int ans = 0;
    for(int x : p)
        for(long long v = x - 1; v <= x + 1; v++)
            if(v > last){ last = v; ans++; break; } // najmniejszy wolny poziom
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
