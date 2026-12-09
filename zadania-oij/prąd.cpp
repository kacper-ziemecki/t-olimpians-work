// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prąd (prad) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Punkty A i B dzielą pętlę na łuki długości x i 1 - x o oporach 20x i 20(1 - x),
       połączone równolegle: R = 20x * 20(1 - x) / 20 = 20 x (1 - x).
    2. Moc: P = U^2 / R.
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
    double U, x;
    cin >> U >> x;
    double R = 20 * x * (1 - x); // opór zastępczy dwóch łuków
    cout << fixed << setprecision(3) << U * U / R << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
