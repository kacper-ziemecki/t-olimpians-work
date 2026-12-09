// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Laba (ryz) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Waga x spełnia x = W / (x / 2), czyli x^2 = 2W, więc x = sqrt(2W).
    2. 2W <= 2 * 10^15 - liczymy pierwiastek całkowity (sqrtl + poprawka o 1).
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
    long long W;
    cin >> W;
    long long x = sqrtl((long double)(2 * W));
    while(x * x > 2 * W) x--;           // poprawka błędu zaokrąglenia
    while((x + 1) * (x + 1) <= 2 * W) x++;
    cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
