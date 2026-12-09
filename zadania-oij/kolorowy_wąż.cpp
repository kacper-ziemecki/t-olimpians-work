// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kolorowy wąż (waz) - X OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Niech P_s to pole głowy po s ruchach (P_0 = (1, 1)). Po t ruchach segment i leży na P_(t-i+1),
       o ile t - i + 1 >= 0.
    2. Segment leżący na P_s jest zamaskowany, gdy kolor(P_s) = t - s + 1, czyli tylko w jednej chwili
       t = s + kolor(P_s) - 1, i tylko gdy kolor(P_s) <= m (wąż ma m segmentów).
    3. Każde pole P_s dodaje więc 1 do licznika jednej chwili t. Wypisujemy liczniki dla t = 1..n.
    Złożoność: O(a b + n).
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
    int a, b;
    cin >> a >> b;
    vector<vector<int>> kol(a + 1, vector<int>(b + 1));
    for(int i = 1; i <= a; i++) for(int j = 1; j <= b; j++) cin >> kol[i][j];
    int n, m;
    string ruchy;
    cin >> n >> m >> ruchy;
    vector<int> cnt(n + 1, 0);
    int x = 1, y = 1; // wiersz, kolumna głowy
    for(int s = 0; s <= n; s++){
        if(s > 0){
            char c = ruchy[s - 1];
            if(c == 'N') x--; else if(c == 'S') x++; else if(c == 'W') y--; else y++;
        }
        long long c = kol[x][y], t = s + c - 1;
        if(c <= m && t >= 1 && t <= n) cnt[t]++;
    }
    for(int t = 1; t <= n; t++) cout << cnt[t] << (t < n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
