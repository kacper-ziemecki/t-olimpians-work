// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Największy plus (plu) - XV OIJ, II etap

    Obserwacje:
    1. Plus o środku w kolumnie i i wierszu r z ramieniem L wymaga: r - L >= 1, r + L <= T_i
       oraz T_j >= r dla wszystkich j z [i - L, i + L] (i oczywiście 1 <= i - L, i + L <= N).
    2. Opłaca się postawić środek najniżej, jak się da: r = L + 1. Wtedy warunki to
       T_i >= 2L + 1 oraz wszystkie T_j >= L + 1 w oknie [i - L, i + L].
    3. Jeśli da się postawić plus z ramieniem L, to da się też z L - 1 (ten sam środek) -
       wyszukujemy binarnie największe L.
    4. Sprawdzenie dla ustalonego L: sumy prefiksowe tablicy [T_j >= L + 1]
       i dla każdego i sprawdzamy, czy okno długości 2L + 1 jest pełne.
    Złożoność: O(N log N).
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

int n;
vector<int> t, pref;

bool ok(int L){
    for(int i = 1; i <= n; i++) pref[i] = pref[i - 1] + (t[i] >= L + 1);
    for(int i = L + 1; i + L <= n; i++)
        if(t[i] >= 2 * L + 1 && pref[i + L] - pref[i - L - 1] == 2 * L + 1) return true;
    return false;
}

void solve(){
    cin >> n;
    t.assign(n + 1, 0);
    pref.assign(n + 1, 0);
    for(int i = 1; i <= n; i++) cin >> t[i];
    int lo = 0, hi = (n - 1) / 2; // L = 0 zawsze się da
    while(lo < hi){
        int mid = (lo + hi + 1) / 2;
        if(ok(mid)) lo = mid;
        else hi = mid - 1;
    }
    cout << lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
