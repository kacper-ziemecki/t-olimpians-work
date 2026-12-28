// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Świece (swi) - XXI OIJ, I etap

    Obserwacje:
    1. Zapałkę możemy zapalić w dowolnym miejscu, więc nie opłaca się zawracać: przechodzimy
       łuk od jednej świeczki do drugiej, a pomijamy dokładnie jedną przerwę między sąsiadami.
    2. Najlepiej pominąć największą przerwę. Potrzebny czas to L - (największa przerwa).
    3. Po posortowaniu pozycji przerwy to a[i+1] - a[i] oraz przerwa przez zero: a[0] + L - a[n-1].
       Dla jednej świeczki przerwa wynosi L, czyli czas 0.
    Złożoność: O(n log n).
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
    int n, l, t;
    cin >> n >> l >> t;
    vector<int> a(n);
    for(int &x : a) cin >> x;
    sort(a.begin(), a.end());

    int przerwa = a[0] + l - a[n - 1];
    for(int i = 0; i + 1 < n; i++) przerwa = max(przerwa, a[i + 1] - a[i]);

    cout << (l - przerwa <= t ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
