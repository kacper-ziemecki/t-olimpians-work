// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciężarek na sprężynce (ciezarek) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Energia drgań E = k_s A^2 / 2 (masa nie ma znaczenia).
    2. (A + dA)^2 = k A^2, więc A + dA = sqrt(k) A, czyli A = dA / (sqrt(k) - 1).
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
    double dA, k;
    cin >> dA >> k;
    cout << fixed << setprecision(3) << dA / (sqrt(k) - 1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
