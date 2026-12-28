// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Osob jest najwyzej 16, wiec liczymy dp po podzbiorach: dp[A] = najkrotszy czas przeprawy zbioru A.
// 2. Dla kazdego podzbioru liczymy z gory jego wage i czas (maksimum).
// 3. Ostatnia grupa to podzbior B zbioru A o wadze <= w. Wystarczy brac grupy zawierajace ustalona osobe z A (np. o najmniejszym numerze), bo ktoras grupa ja zawiera.
// 4. Razem okolo 3^15 = 14 mln krokow.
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

int waga[1 << 16], czas[1 << 16], dp[1 << 16];

void solve(){
    int w, n;
    cin >> w >> n;
    for(int i = 0; i < n; i++){
        int t, x;
        cin >> t >> x;
        for(int A = 0; A < 1 << i; A++){
            waga[A | 1 << i] = waga[A] + x;
            czas[A | 1 << i] = max(czas[A], t);
        }
    }
    for(int A = 1; A < 1 << n; A++){
        int pierw = A & -A, reszta = A ^ pierw;
        dp[A] = 1e9;
        for(int B = reszta; ; B = (B - 1) & reszta){
            if(waga[B | pierw] <= w) dp[A] = min(dp[A], dp[reszta ^ B] + czas[B | pierw]);
            if(!B) break;
        }
    }
    cout << dp[(1 << n) - 1] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
