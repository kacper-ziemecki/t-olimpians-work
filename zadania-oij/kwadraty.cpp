// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kwadraty (kwadraty) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Niech lo = min(a, b), hi = max(a, b), D = hi - lo. Szukamy u^2 = n + hi oraz w^2 = n + lo,
       czyli u^2 - w^2 = (u - w)(u + w) = D, a n = w^2 - lo jest najmniejsze dla najmniejszego w >= 0.
    2. Dla każdego rozkładu D = p * q (p <= q, p i q tej samej parzystości): w = (q - p) / 2.
       Wystarczy przejrzeć dzielniki p <= sqrt(D) <= 44722.
    3. Dla D = 0 najmniejsze jest w = 0 (0 = 0^2), czyli n = -a. Brak rozkładu -> "brak".
    Złożoność: O(sqrt(|a - b|)).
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
    long long a, b;
    cin >> a >> b;
    long long lo = min(a, b), hi = max(a, b), D = hi - lo;
    if(D == 0){ cout << -lo << endl; return; }
    long long best = -1; // najmniejsze w
    for(long long p = 1; p * p <= D; p++){
        if(D % p) continue;
        long long q = D / p;
        if((q - p) % 2) continue;
        long long w = (q - p) / 2;
        if(best == -1 || w < best) best = w;
    }
    if(best == -1) cout << "brak" << endl;
    else cout << best * best - lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
