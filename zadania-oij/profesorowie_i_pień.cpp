// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Profesorowie i pień (prof) - VII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Mierzymy położenia od chudszego profesora: m1 w 0, środek pnia (40 kg) w 1, m2 w 2.
    2. Ławka jest w równowadze, gdy kamień jest w środku masy:
       x = (40 * 1 + m2 * 2) / (m1 + m2 + 40).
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
    double m1, m2;
    cin >> m1 >> m2;
    if(m1 > m2) swap(m1, m2);
    cout << fixed << setprecision(2) << (40 + 2 * m2) / (m1 + m2 + 40) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
