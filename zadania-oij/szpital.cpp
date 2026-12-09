// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szpital (szp) - XIII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. max(|xi - xj|, |yi - yj|) po wszystkich j to max z czterech wartości:
       xi - minX, maxX - xi, yi - minY, maxY - yi (najdalej leżą skrajne miasta).
    2. Liczymy minX, maxX, minY, maxY i dla każdego miasta jego najgorszy czas w O(1);
       wybieramy najmniejszy, przy remisie miasto o mniejszym numerze.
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
    vector<long long> x(n), y(n);
    for(int i = 0; i < n; i++) cin >> x[i] >> y[i];
    long long mnx = *min_element(x.begin(), x.end()), mxx = *max_element(x.begin(), x.end());
    long long mny = *min_element(y.begin(), y.end()), mxy = *max_element(y.begin(), y.end());
    long long best = LLONG_MAX;
    int ans = 0;
    for(int i = 0; i < n; i++){
        long long d = max({x[i] - mnx, mxx - x[i], y[i] - mny, mxy - y[i]});
        if(d < best){ best = d; ans = i + 1; }
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
