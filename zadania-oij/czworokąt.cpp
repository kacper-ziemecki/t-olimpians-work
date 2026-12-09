// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Czworokąt (czw) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. W równoległoboku ABCD przekątne mają wspólny środek: A + C = B + D, więc D = A + C - B.
    2. Równoległobok nie istnieje, gdy A, B, C są współliniowe: iloczyn wektorowy (B-A) x (C-A) = 0.
    Złożoność: O(1) na przypadek.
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
    int n;
    cin >> n;
    while(n--){
        long long xa, ya, xb, yb, xc, yc;
        cin >> xa >> ya >> xb >> yb >> xc >> yc;
        if((xb - xa) * (yc - ya) - (yb - ya) * (xc - xa) == 0) cout << "NIE" << endl;
        else cout << xa + xc - xb << ' ' << ya + yc - yb << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
