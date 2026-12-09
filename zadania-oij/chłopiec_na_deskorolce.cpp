// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Chłopiec na deskorolce (chl) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Zasada zachowania pędu w poziomie: (M + 4 + 1) v1 = (M + 4) u - 1 * v2, więc chłopiec po rzucie
       jedzie z prędkością u = ((M + 5) v1 + v2) / (M + 4).
    2. Piłka spada z h = 1.7 m w czasie t = sqrt(2h / g), a chłopiec i piłka oddalają się z prędkością u + v2.
    3. Odległość: (u + v2) * t.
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
    double M, v1, v2;
    cin >> M >> v1 >> v2;
    double u = ((M + 5) * v1 + v2) / (M + 4);
    double t = sqrt(2 * 1.7 / 10);
    cout << fixed << setprecision(3) << (u + v2) * t << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
