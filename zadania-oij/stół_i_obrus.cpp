// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Stół i obrus (sio) - XIII MOI, zawody indywidualne, etap I

    Obserwacje:
    1. Obrus kładziemy równolegle do boków stołu, więc w jednym wymiarze przykrywa
       min(bok stołu, bok obrusu), a wymiary są niezależne.
    2. Obrus można obrócić o 90 stopni: wynik = max(min(n,a) * min(m,b), min(n,b) * min(m,a)).
    Złożoność: O(1).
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
    long long n, m, a, b;
    cin >> n >> m >> a >> b;
    cout << max(min(n, a) * min(m, b), min(n, b) * min(m, a)) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
