// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najwolniejszych przeprowadzamy parami. Dwoch najszybszych (a <= b) nosi latarke.
// 2. Przeprowadzenie dwoch najwolniejszych (y <= z) i powrot latarki to jeden z dwoch sposobow:
//    - a i b ida, a wraca, y i z ida razem, b wraca: b + a + z + b,
//    - a odprowadza kazdego osobno: z + a + y + a.
// 3. Bierzemy tanszy sposob, dopoki zostaja wiecej niz 3 osoby. Koncowki: 3 osoby to a + b + c, 2 osoby to b, 1 osoba to a.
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
    int n;
    cin >> n;
    vector<long long> t(n);
    for(auto &x : t) cin >> x;
    long long s = 0;
    for(; n > 3; n -= 2) s += min(t[0] + 2 * t[1] + t[n - 1], 2 * t[0] + t[n - 2] + t[n - 1]);
    if(n == 3) s += t[0] + t[1] + t[2];
    else s += t[n - 1];
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
