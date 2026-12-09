// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wyprawa (wyp) - XII MOI, zawody indywidualne, etap II

    Obserwacje:
    1. Trasa to spójny fragment, który najpierw ściśle rośnie, a potem ściśle maleje
       (każda z części może być pusta). Ma jeden najwyższy szczyt i.
    2. inc[i] - długość ściśle rosnącego fragmentu kończącego się w i, dec[i] - długość ściśle
       malejącego fragmentu zaczynającego się w i. Najdłuższa trasa ze szczytem i ma inc[i] + dec[i] - 1.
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
    vector<long long> a(n);
    for(auto &x : a) cin >> x;
    vector<int> inc(n, 1), dec(n, 1);
    for(int i = 1; i < n; i++) if(a[i - 1] < a[i]) inc[i] = inc[i - 1] + 1;
    for(int i = n - 2; i >= 0; i--) if(a[i] > a[i + 1]) dec[i] = dec[i + 1] + 1;
    int wynik = 0;
    for(int i = 0; i < n; i++) wynik = max(wynik, inc[i] + dec[i] - 1);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
