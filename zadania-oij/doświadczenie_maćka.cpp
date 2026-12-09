// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Doświadczenie Maćka (doswiadczenie) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Kulka: V = 2.5 * 10^-6 m^3, m = 600 * V = 1.5 * 10^-3 kg, ciężar mg = 0.015 N,
       wypór F_w = 1000 * V * g = 0.025 N.
    2. Praca sił w wodzie na drodze h zamienia się w energię potrzebną do wzniesienia na H:
       (F_w - mg - F_op) * h = m g H, więc F_op = 0.01 - 0.015 * H / h [N].
    3. Wynik w mikroniutonach (* 10^6), zaokrąglony do całości.
    Złożoność: O(1).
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
    double h, H;
    cin >> h >> H;
    double F = 0.01 - 0.015 * H / h; // siła oporu w niutonach
    cout << fixed << setprecision(0) << F * 1e6 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
