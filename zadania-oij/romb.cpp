// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Romb (rom) - XXI OIJ, I etap

    Obserwacje:
    1. Wiersz i to n - i kropek, n krzyżyków i i - 1 kropek.
    2. string(ile, znak) buduje napis z powtórzonego znaku, więc wystarczy jedna pętla.
    Złożoność: O(n^2).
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
    for(int i = 1; i <= n; i++)
        cout << string(n - i, '.') << string(n, '#') << string(i - 1, '.') << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
