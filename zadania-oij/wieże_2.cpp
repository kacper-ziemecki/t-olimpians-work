// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wieże (wie) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Wieża jest stabilna, gdy litery od dołu do góry nie maleją. Wieże, które same nie są stabilne,
       odrzucamy. Stabilną wieżę opisuje para (dolna litera x, górna litera y) i wysokość w.
    2. Wieżę B można położyć na A, gdy górna litera A <= dolna litera B. To łańcuch przedziałów
       liter, więc liczymy DP po literach: F(c) = najwyższa stabilna budowla z górną literą <= c.
    3. Dla litery c: baza = max(F(c-1), F(x) + w dla wież [x, c] z x < c). Wszystkie wieże stałe [c, c]
       zawsze opłaca się dołożyć na górę, więc najlepsza budowla kończąca się na c ma wysokość baza + S_c.
    Złożoność: O(suma długości).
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
    vector<vector<pair<int,long long>>> konczy(26); // wieże [x, y], x < y: konczy[y] = {x, w}
    vector<long long> stale(26, 0);                 // suma wysokości wież z jedną literą
    for(int i = 0; i < n; i++){
        string s;
        cin >> s;
        if(!is_sorted(s.begin(), s.end())) continue;
        int x = s.front() - 'a', y = s.back() - 'a';
        if(x == y) stale[x] += s.size();
        else konczy[y].pb({x, (long long)s.size()});
    }
    vector<long long> F(26, 0);
    for(int c = 0; c < 26; c++){
        long long baza = (c > 0 ? F[c - 1] : 0);
        for(auto [x, w] : konczy[c]) baza = max(baza, F[x] + w);
        F[c] = baza + stale[c];
    }
    cout << F[25] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
