// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Teleportacja (tel) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Długości skoków to potęgi dwójki 1, 2, 4, ..., 2^k, każda użyta co najmniej raz
       (kolejne skoki są równe albo dwa razy dłuższe).
    2. Dla ustalonego k bierzemy po jednym skoku z każdej potęgi (suma 2^(k+1) - 1), a resztę R
       dokładamy najmniejszą liczbą skoków o długościach <= 2^k: R / 2^k + popcount(R mod 2^k).
       Dodatkowe skoki da się wstawić obok skoków tej samej długości.
    3. Sprawdzamy wszystkie k (do ~60) i bierzemy minimum.
    Złożoność: O(log N).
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
    long long n;
    cin >> n;
    long long best = LLONG_MAX;
    for(int k = 0; k < 61; k++){
        long long base = (1LL << (k + 1)) - 1; // 1 + 2 + ... + 2^k
        if(base > n) break;
        long long R = n - base, P = 1LL << k;
        best = min(best, k + 1 + R / P + __builtin_popcountll(R % P));
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
