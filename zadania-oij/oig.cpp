// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    OIG (oig) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Pawełek przeczyta słowo wtedy i tylko wtedy, gdy składa się ono wyłącznie z liter O, I, G.
    Złożoność: O(|s|).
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
    bool ok = true;
    for(char c : s) if(c != 'O' && c != 'I' && c != 'G') ok = false;
    cout << (ok ? "OIG" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
