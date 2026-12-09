// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kulki (kulki) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Pierwsza kulka spada swobodnie z wysokości h: v^2 = 2 g h.
    2. Druga, rzucona z szybkością u, uderza z szybkością 3v: (3v)^2 = u^2 + 2 g h = u^2 + v^2
       (energia nie zależy od kierunku rzutu).
    3. Stąd u = sqrt(8) v = 2 sqrt(2) v.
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
    double v;
    cin >> v;
    cout << fixed << setprecision(3) << sqrt(8.0) * v << endl; // u^2 = 9v^2 - v^2
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
