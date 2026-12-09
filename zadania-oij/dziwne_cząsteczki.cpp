// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Dziwne cząsteczki (dziwne) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Oddziaływanie pary to max(K, |a - b|) = K + max(0, |a - b| - K).
       Suma to K * C(N, 2) plus nadwyżki par o różnicy większej niż K.
    2. Ładunki są <= 10^4, więc liczymy cnt[v]. Dla większej wartości v pary z u <= v - K - 1
       dają cnt[v] * ((v - K) * ile(u <= v-K-1) - suma(u <= v-K-1)) - sumy prefiksowe
       liczności i wartości.
    3. Wynik do ~5 * 10^15 - long long.
    Złożoność: O(N + max A).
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
    int n, K;
    cin >> n >> K;
    const int V = 10000;
    vector<long long> cnt(V + 1, 0);
    for(int i = 0; i < n; i++){
        int a;
        cin >> a;
        cnt[a]++;
    }
    vector<long long> ile(V + 1, 0), suma(V + 1, 0); // prefiksy: liczba i suma ładunków <= x
    for(int v = 1; v <= V; v++){
        ile[v] = ile[v - 1] + cnt[v];
        suma[v] = suma[v - 1] + cnt[v] * v;
    }
    long long wynik = (long long)K * n * (n - 1) / 2;
    for(int v = 1; v <= V; v++){
        int g = v - K - 1; // mniejsze ładunki z różnicą > K
        if(g >= 1 && cnt[v]) wynik += cnt[v] * ((long long)(v - K) * ile[g] - suma[g]);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
