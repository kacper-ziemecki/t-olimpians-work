// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Idealny bałwan (bal) - XVIII OIJ, I etap

    Obserwacje:
    1. Promienie kul to 3r, 2r, r (r całkowite), więc śniegu potrzeba 9r^2 + 4r^2 + r^2 = 14r^2,
       a wysokość bałwana to suma średnic: 6r + 4r + 2r = 12r.
    2. Szukamy największego r z 14r^2 <= N, czyli r^2 <= floor(N / 14) - całkowity pierwiastek.
    3. sqrtl dla liczb rzędu 10^17 może się pomylić o 1, więc poprawiamy wynik pętlami.
    Złożoność: O(1).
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
    ll n;
    cin >> n;
    ll q = n / 14;
    ll r = sqrtl((long double)q);
    while(r * r > q) r--;               // obs. 3
    while((r + 1) * (r + 1) <= q) r++;
    cout << 12 * r << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
