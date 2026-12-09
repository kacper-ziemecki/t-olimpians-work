// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prezenty (pre) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Jeśli wagi to x <= y <= z, to średnie par to (x+y)/2 <= (x+z)/2 <= (y+z)/2, czyli a, b, c po posortowaniu.
    2. Środkowy prezent: y = (x+y)/2 + (y+z)/2 - (x+z)/2 = a + c - b.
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
    int t[3];
    cin >> t[0] >> t[1] >> t[2];
    sort(t, t + 3);
    cout << t[0] + t[2] - t[1] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
