// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szarlotka (sza) - Letni obóz treningowy OIJ 2020, dzień 1

    Obserwacje:
    1. Niech P_i - sumy prefiksowe (P_0 = 0). Suma spójnego fragmentu (l, r] to P_r - P_l, l < r.
    2. Dla ustalonego r chcemy P_l jak najbliższe P_r - K. Trzymamy wcześniejsze sumy prefiksowe
       w zbiorze uporządkowanym i sprawdzamy następnik i poprzednik wartości P_r - K (lower_bound).
    3. |P_i| <= 5 * 10^17, |K| <= 10^18, więc wszystkie różnice (<= 2 * 10^18) mieszczą się w long long.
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

void solve(){
    int n;
    long long k;
    cin >> n >> k;
    set<long long> st = {0}; // P_0
    long long p = 0, best = LLONG_MAX;
    for(int i = 0; i < n; i++){
        long long a;
        cin >> a;
        p += a;
        long long target = p - k; // szukamy P_l blisko p - K
        auto it = st.lower_bound(target);
        if(it != st.end()) best = min(best, *it - target);
        if(it != st.begin()) best = min(best, target - *prev(it));
        st.insert(p);
    }
    cout << best << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
