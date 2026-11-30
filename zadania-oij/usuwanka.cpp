// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Usuwanka (usu) - XIV OIJ, II etap

    Obserwacje:
    1. Każdy klocek jest albo wybrany (ruch), albo usunięty przez wybrany klocek stojący na lewo od niego.
       Wybrany klocek i usuwa najwyżej T_i innych.
    2. Zbiór wybranych C wystarcza <=> dla każdego prefiksu [1..q]:
       (liczba niewybranych w prefiksie) <= (suma T_i wybranych w prefiksie),
       czyli suma (1 + T_i) po wybranych i <= q jest >= q.
       Konieczność - z obs. 1. Dostateczność: wykonujemy ruchy od prawej do lewej, każdy wybrany
       klocek zabiera najbliższe wciąż leżące klocki po prawej.
    3. To klasyczny problem "tankowania": idziemy po q, a gdy suma (1 + T_i) jest za mała, dobieramy
       spośród klocków i <= q ten o największym 1 + T_i (kopiec). Wybór największego jest optymalny
       (argument wymiany - większy zapas pomaga wszystkim kolejnym prefiksom).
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
    priority_queue<long long> pq; // dostępne wartości 1 + T_i
    long long sum = 0;
    int ans = 0;
    for(int q = 1; q <= n; q++){
        long long t;
        cin >> t;
        pq.push(1 + t);
        while(sum < q){ sum += pq.top(); pq.pop(); ans++; } // dobieramy największy zapas
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
