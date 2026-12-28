// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Miasta A i B sasiaduja, gdy nie ma trzeciego miasta C, dla ktorego d(A,C) + d(C,B) = d(A,B).
// 2. n <= 200, wiec wystarczy sprawdzic wszystkie trojki w O(n^3).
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

int d[205][205];

void solve(){
    int n;
    cin >> n;
    for(int i = 1; i <= n; i++) for(int j = 1; j <= n; j++) cin >> d[i][j];
    for(int a = 1; a <= n; a++) for(int b = a + 1; b <= n; b++){
        bool ok = 1;
        for(int c = 1; c <= n && ok; c++)
            if(c != a && c != b && d[a][c] + d[c][b] == d[a][b]) ok = 0;
        if(ok) cout << a << ' ' << b << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
