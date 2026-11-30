// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    H4x0r (hax) - XIV OIJ, I etap

    Obserwacje:
    1. Każdą literę zamieniamy niezależnie: a->4, e->3, i->1, o->0, s->5, reszta bez zmian.
    2. Wystarczy jedno przejście po napisie z tablicą zamian.
    Złożoność: O(|S|).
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
    char zam[128];
    for(int c = 0; c < 128; c++) zam[c] = c;
    zam['a'] = '4'; zam['e'] = '3'; zam['i'] = '1'; zam['o'] = '0'; zam['s'] = '5';
    for(char &c : s) c = zam[(int)c];
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
