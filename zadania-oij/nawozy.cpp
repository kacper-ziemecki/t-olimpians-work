// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Nawozy (nawozy) - VII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Kwiaty z cyfrą c muszą dostać nawóz typu c - dla każdego typu potrzeba cnt[c] <= posiadane[c].
    2. Kwiaty z literą D mogą dostać dowolny nawóz, więc wystarczy, że suma nadwyżek
       (posiadane[c] - cnt[c]) jest >= liczbie liter D.
    Złożoność: O(L + N).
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
    int n, l;
    cin >> n >> l;
    string s;
    cin >> s;
    vector<long long> cnt(10, 0);
    long long d = 0;
    for(char c : s){
        if(c == 'D') d++;
        else cnt[c - '0']++;
    }
    long long zapas = 0;
    bool ok = true;
    for(int i = 1; i <= n; i++){
        long long c;
        cin >> c;
        if(c < cnt[i]) ok = false;
        else zapas += c - cnt[i];
    }
    cout << (ok && zapas >= d ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
