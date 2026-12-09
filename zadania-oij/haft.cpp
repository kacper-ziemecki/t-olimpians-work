// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Haft (haft) - VII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Warstw jest L = (liczba wzorów) * W, a serweta to kwadrat 2L x 2L.
    2. Pole (i, j) leży w warstwie min(i, j, 2L-1-i, 2L-1-j) (licząc od zewnątrz),
       a warstwa k ma wzór numer k mod (liczba wzorów).
    3. Wzory czytamy z całego pierwszego wiersza (znaki o kodach 33..126).
    Złożoność: O(L^2).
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
    string line, s;
    getline(cin, line);
    for(char c : line) if(c >= 33 && c <= 126) s += c;
    int W;
    cin >> W;
    int n = 2 * (int)s.size() * W;
    for(int i = 0; i < n; i++){
        string r(n, ' ');
        for(int j = 0; j < n; j++) r[j] = s[min({i, j, n - 1 - i, n - 1 - j}) % s.size()];
        cout << r << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
