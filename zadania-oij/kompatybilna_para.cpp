// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kompatybilna para (par) - XIX OIJ, III etap

    Obserwacje:
    1. Liczy się tylko zbiór cyfr na karcie - zapisujemy go jako 10-bitową maskę
       (1024 możliwości) i zliczamy cnt[maska].
    2. Para jest kompatybilna <=> maski są rozłączne (x & y == 0). Sumujemy cnt[x] * cnt[y]
       po parach masek x < y. Para x == y odpada, bo niepusta maska nie jest rozłączna
       sama ze sobą.
    3. Wynik do ok. 4.5 * 10^10 - long long.
    Złożoność: O(N * 10 + 1024^2).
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

typedef long long ll;

void solve(){
    int n;
    cin >> n;
    vector<ll> cnt(1024, 0);
    for(int i = 0; i < n; i++){
        ll a;
        cin >> a;
        int maska = 0; // obs. 1
        while(a > 0){
            maska |= 1 << (a % 10);
            a /= 10;
        }
        cnt[maska]++;
    }
    ll res = 0;
    for(int x = 0; x < 1024; x++)
        for(int y = x + 1; y < 1024; y++)
            if((x & y) == 0) res += cnt[x] * cnt[y]; // obs. 2
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
