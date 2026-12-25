// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. A(k) to mediana gmin o kolorze k, a mediana daje najmniejsza sume odleglosci.
// 2. Po posortowaniu kazdy kolor to spojny przedzial.
// 3. Koszt przedzialu liczymy w O(1) z sum prefiksowych: suma prawej polowy minus suma lewej.
// 4. dp[k][i] = najmniejszy koszt pierwszych i gmin przy k kolorach. Miejsce ostatniego ciecia nie maleje wraz z i, wiec dziala metoda dziel i zwyciezaj: O(m n log n).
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

vector<long long> a, sum, pop, akt;

long long koszt(int l, int r){ // przedzial [l, r)
    int s1 = (l + r) / 2, s2 = (l + r + 1) / 2;
    return (sum[r] - sum[s2]) - (sum[s1] - sum[l]);
}

// liczy akt[l..r], a najlepsze ciecie lezy w [cl, cr]
void dziel(int l, int r, int cl, int cr){
    if(l > r) return;
    int s = (l + r) / 2, naj = cl;
    akt[s] = LLONG_MAX;
    for(int c = cl; c <= min(s, cr); c++){
        long long x = pop[c] + koszt(c, s);
        if(x < akt[s]){
            akt[s] = x;
            naj = c;
        }
    }
    dziel(l, s - 1, cl, naj);
    dziel(s + 1, r, naj, cr);
}

void solve(){
    int n, m;
    cin >> n >> m;
    a.resize(n);
    sum.resize(n + 1);
    pop.resize(n + 1);
    akt.resize(n + 1);
    for(auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    for(int i = 0; i < n; i++) sum[i + 1] = sum[i] + a[i];
    for(int i = 0; i <= n; i++) pop[i] = koszt(0, i);
    while(--m){
        dziel(0, n, 0, n);
        pop = akt;
    }
    cout << pop[n] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
