// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Modulo 3 mamy x^2 + x + 1 = x^2 - 2x + 1 = (x - 1)^2, wiec liczymy wspolczynnik w (x - 1)^(2n).
// 2. Przy x^i stoi C(2n, i) * (-1)^(2n-i), a znak zalezy tylko od parzystosci i.
// 3. C(2n, i) modulo 3 daje twierdzenie Lucasa: iloczyn C(a, b) po cyfrach liczb 2n oraz i w systemie trojkowym.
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
    const int C[3][3] = {{1, 0, 0}, {1, 1, 0}, {1, 2, 1}};
    int k;
    cin >> k;
    while(k--){
        long long n, i;
        cin >> n >> i;
        int w = i % 2 ? 2 : 1; // 2 to -1 modulo 3
        for(n *= 2; n; n /= 3, i /= 3) w = w * C[n % 3][i % 3] % 3;
        cout << w << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
