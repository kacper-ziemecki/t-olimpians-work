// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    ... albo psikus! (psi) - XV OIJ, I etap

    Obserwacje:
    1. Niech P_i = C_1 + ... + C_i (P_0 = 0). Suma na przedziale [L, R] to P_R - P_{L-1}.
    2. Ta suma jest parzysta <=> P_R i P_{L-1} mają tę samą parzystość.
    3. Liczymy, ile sum prefiksowych P_0..P_N jest parzystych (c0) i nieparzystych (c1).
       Odpowiedź = c0 * (c0 - 1) / 2 + c1 * (c1 - 1) / 2 (pary o tej samej parzystości).
    4. Wynik może przekroczyć 2^31 - long long.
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
    long long cnt[2] = {1, 0}; // P_0 = 0 jest parzyste
    int p = 0;                 // parzystość bieżącej sumy prefiksowej
    for(int i = 0; i < n; i++){
        int c;
        cin >> c;
        p ^= c & 1;
        cnt[p]++;
    }
    cout << cnt[0] * (cnt[0] - 1) / 2 + cnt[1] * (cnt[1] - 1) / 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
