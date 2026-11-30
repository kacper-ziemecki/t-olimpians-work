// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przelewy (prz) - Letni obóz treningowy OIJ 2020, dzień 1

    Obserwacje:
    1. Liczy się tylko bilans każdej osoby: b_i = suma A[i][j] (suma wszystkich bilansów = 0).
    2. Grupę k osób o zerowej sumie bilansów da się rozliczyć k - 1 przelewami (łańcuchem), a mniej
       się nie da: przelewy tworzą graf, którego każda spójna składowa ma zerową sumę bilansów,
       a składowa o k wierzchołkach ma >= k - 1 krawędzi.
    3. Wynik = N - (największa liczba grup w podziale osób na grupy o zerowej sumie).
    4. DP po maskach: dp[mask] = max po i z mask dp[mask bez i] + [suma(mask) == 0] - dodajemy osoby
       po kolei i liczymy, ile razy suma prefiksu była zerem (każde zero zamyka grupę).
    Złożoność: O(2^N * N).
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
    vector<long long> b(n, 0);
    for(int i = 0; i < n; i++)
        for(int j = 0; j < n; j++){ long long x; cin >> x; b[i] += x; }

    int full = 1 << n;
    vector<long long> sum(full, 0);
    vector<int> dp(full, 0);
    for(int mask = 1; mask < full; mask++){
        int low = __builtin_ctz(mask);
        sum[mask] = sum[mask ^ (1 << low)] + b[low];
        for(int i = 0; i < n; i++)
            if(mask >> i & 1) dp[mask] = max(dp[mask], dp[mask ^ (1 << i)]);
        if(sum[mask] == 0) dp[mask]++; // zamykamy grupę o zerowej sumie
    }
    cout << n - dp[full - 1] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
