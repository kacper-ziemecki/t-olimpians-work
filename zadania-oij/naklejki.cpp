// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Naklejki (naklejki) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Operacja (L, P) kopiuje w lewo-prawo z nakładaniem, więc sufiks [P, N] staje się
       okresowym powtórzeniem bloku [L, P-1]: s[i] = s[L + (i - L) mod (P - L)] dla i >= P.
    2. Ostateczną wartość pozycji x wyznacza ostatnia operacja j z P_j <= x: s[x] to końcowa
       wartość pozycji src < P_j (późniejsze operacje mają P > x > src, więc jej nie ruszają).
    3. Idziemy po operacjach od końca, pamiętając m = najmniejsze dotąd P. Operacja z P < m
       ustala źródło dla pozycji [P, m-1]; pozostałe operacje nic nie zmieniają.
    4. Źródło jest zawsze na lewo, więc wynik liczymy od lewej: s[x] = s[src[x]].
    Złożoność: O(N + M).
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
    int n, m;
    string s;
    cin >> n >> m >> s;
    vector<int> L(m), P(m);
    for(int i = 0; i < m; i++) cin >> L[i] >> P[i];
    vector<int> src(n + 1, 0); // 0 - pozycja niezmieniona
    int mn = n + 1;
    for(int j = m - 1; j >= 0; j--){
        if(P[j] >= mn) continue;
        int d = P[j] - L[j];
        for(int x = P[j]; x < mn; x++) src[x] = L[j] + (x - L[j]) % d;
        mn = P[j];
    }
    for(int x = 1; x <= n; x++)
        if(src[x]) s[x - 1] = s[src[x] - 1];
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
