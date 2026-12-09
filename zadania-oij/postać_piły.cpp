// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Postać Piły (postacpily) - VII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Litery o nieparzystym indeksie (od 0) trafiają do środkowego wiersza.
    2. Indeksy podzielne przez 4 - do górnego, a dające resztę 2 z dzielenia przez 4 - do dolnego.
    3. Pozostałe miejsca wypełniamy kropkami.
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
    string s;
    cin >> s;
    int n = s.size();
    vector<string> r(3, string(n, '.'));
    for(int i = 0; i < n; i++){
        int w = (i % 2 == 1) ? 1 : (i % 4 == 0 ? 0 : 2); // wiersz dla i-tej litery
        r[w][i] = s[i];
    }
    for(auto &x : r) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
