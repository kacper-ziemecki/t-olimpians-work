// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Firma (firma) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Najmniejsza leksykograficznie permutacja liter to litery posortowane rosnąco.
    2. Liter jest tylko 26, więc wystarczy sortowanie przez zliczanie.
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
    string s;
    cin >> n >> s;
    int cnt[26] = {};
    for(char c : s) cnt[c - 'A']++;
    string w;
    for(int c = 0; c < 26; c++) w += string(cnt[c], 'A' + c);
    cout << w << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
