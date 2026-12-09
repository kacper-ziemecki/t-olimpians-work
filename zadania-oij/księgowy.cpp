// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Księgowy (ksi) - XI OIG, zawody indywidualne, etap I

    Obserwacje:
    1. P[k] - sumy prefiksowe. Odwrócenie [i, j] zmienia tylko P[i..j-1]; nowe wartości to
       P[i-1] + P[j] - P[m] dla m z [i, j-1]. Warunki: P[k] >= 0 dla k < i i k >= j oraz
       max(P[i..j-1]) <= P[i-1] + P[j].
    2. Brak ujemnych prefiksów: odpowiedź "1 1". Niech f - pierwszy, g - ostatni ujemny prefiks.
       Wtedy i <= f oraz j >= g + 1 (gdy g = n, odpowiedź NIE).
    3. Dla ustalonego i najlepszym j jest J - pierwsze maksimum P na [g+1, n] (każde inne j ma
       mniejsze P[j] i nie mniejsze maksimum w środku). Najmniejsze dobre i: pierwsze i <= f
       z max(P[i..g]) <= P[i-1] + P[J]. Potem najmniejsze j znajdujemy liniowym przejściem
       od g + 1 z bieżącym maksimum.
    Złożoność: O(n).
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
    vector<long long> P(n + 1, 0);
    for(int i = 1; i <= n; i++){
        long long a;
        cin >> a;
        P[i] = P[i - 1] + a;
    }
    int f = 0, g = 0;
    for(int k = 1; k <= n; k++) if(P[k] < 0){ if(!f) f = k; g = k; }
    if(!f){ cout << "1 1" << endl; return; }
    if(g == n){ cout << "NIE" << endl; return; }
    int J = g + 1;
    for(int k = g + 1; k <= n; k++) if(P[k] > P[J]) J = k;
    // sm[i] = max(P[i..g])
    vector<long long> sm(g + 2, LLONG_MIN);
    for(int k = g; k >= 1; k--) sm[k] = max(sm[k + 1], P[k]);
    int I = 0;
    for(int i = 1; i <= f; i++) if(sm[i] <= P[i - 1] + P[J]){ I = i; break; }
    if(!I){ cout << "NIE" << endl; return; }
    long long mx = sm[I]; // max(P[I..j-1])
    for(int j = g + 1; j <= n; j++){
        if(mx <= P[I - 1] + P[j]){ cout << I << ' ' << j << endl; return; }
        mx = max(mx, P[j]);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
