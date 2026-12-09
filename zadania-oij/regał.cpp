// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Regał (regal) - X OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Pudełka mają różne liczby kulek, więc wystarczy posortować napisy rosnąco po długości.
    Złożoność: O(n log n + suma długości).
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
    vector<string> p(n);
    for(auto &s : p) cin >> s;
    sort(p.begin(), p.end(), [](const string &a, const string &b){ return a.size() < b.size(); });
    for(auto &s : p) cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
