// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sklep (skl) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Jeśli c najmniejszych monet (1, 2, 2, 3, 3, 3, ...) ma sumę S <= k, to k da się wydać c monetami:
       największą monetę zamieniamy na monetę o nominale większym o k - S (taki nominał jest wolny).
       Więcej niż c monet się nie da, gdy c + 1 najmniejszych ma sumę > k.
    2. Bierzemy wszystkie monety o nominałach 1..m, gdzie m to największe z m(m+1)(2m+1)/6 <= k
       (wyszukiwanie binarne, m <= 1.5 * 10^6), i r = (k - T(m)) / (m + 1) monet o nominale m + 1.
    3. Wynik: m(m+1)/2 + r.
    Złożoność: O(n log k).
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

long long T(long long m){ return m * (m + 1) * (2 * m + 1) / 6; } // suma monet o nominałach 1..m

void solve(){
    int n;
    cin >> n;
    while(n--){
        long long k;
        cin >> k;
        long long lo = 0, hi = 1500000;
        while(lo < hi){
            long long mid = (lo + hi + 1) / 2;
            if(T(mid) <= k) lo = mid; else hi = mid - 1;
        }
        long long m = lo;
        cout << m * (m + 1) / 2 + (k - T(m)) / (m + 1) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
