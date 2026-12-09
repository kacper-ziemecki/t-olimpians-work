// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podciąg arytmetyczny (arytmetyczny) - X OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Fragment [x, y] jest arytmetyczny, gdy wszystkie różnice a[i+1] - a[i] dla i w [x, y-1] są równe.
    2. Liczymy od prawej R[i] - najdalszy koniec arytmetycznego fragmentu zaczynającego się w i:
       R[i] = R[i+1], jeśli różnica w i równa się różnicy w i+1, wpp. R[i] = i + 1.
    3. Odpowiedź TAK wtedy i tylko wtedy, gdy y <= R[x].
    Złożoność: O(n + q).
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
    int n, q;
    cin >> n >> q;
    vector<long long> a(n + 2);
    for(int i = 1; i <= n; i++) cin >> a[i];
    vector<int> R(n + 2);
    R[n] = n;
    if(n >= 2) R[n - 1] = n;
    for(int i = n - 2; i >= 1; i--)
        R[i] = (a[i+1] - a[i] == a[i+2] - a[i+1]) ? R[i + 1] : i + 1;
    while(q--){
        int x, y;
        cin >> x >> y;
        cout << (y <= R[x] ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
