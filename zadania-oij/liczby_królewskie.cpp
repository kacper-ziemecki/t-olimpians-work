// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby królewskie (krolewskie) - X OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Liczby 2j i 2j+1 mają w zapisie binarnym odpowiednio popcount(j) i popcount(j) + 1 jedynek,
       więc w każdej parze (2j, 2j+1) dokładnie jedna jest królewska.
    2. Stąd k-ta liczba królewska (j = k - 1) to 2j, gdy popcount(j) jest parzysty, a wpp. 2j + 1.
    Złożoność: O(1) na zapytanie.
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
    int t;
    cin >> t;
    while(t--){
        long long k;
        cin >> k;
        long long j = k - 1;
        cout << 2 * j + (__builtin_popcountll(j) & 1) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
