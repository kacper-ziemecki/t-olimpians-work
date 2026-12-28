// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trasy moga isc od liscia do liscia, wiec l tras daje 2l koncow. Zdejmujemy z drzewa liscie warstwami.
// 2. Kazda z 2l polowek trasy moze miec w kazdej warstwie najwyzej jedna stacje. Z warstwy wezmiemy wiec najwyzej min(2l, liczba stacji w warstwie).
// 3. Ta granica jest osiagalna, wiec wynik to suma tych minimow.
// 4. Warstwy liczy kolejka. Zamiast list sasiedztwa trzymamy xor numerow niezdjetych sasiadow - dla liscia to dokladnie jego jedyny sasiad.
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

const int N = 1e6 + 5;
int st[N], sas[N], war[N], ile[N], q[N];

void solve(){
    int n, l, k = 0;
    cin >> n >> l;
    for(int i = 1; i < n; i++){
        int a, b;
        cin >> a >> b;
        st[a]++, st[b]++;
        sas[a] ^= b, sas[b] ^= a;
    }
    for(int v = 1; v <= n; v++) if(st[v] == 1) q[k++] = v;
    for(int i = 0; i < k; i++){
        int v = q[i], u = sas[v];
        ile[war[v]]++;
        if(!st[v]) continue; // ostatnia stacja
        sas[u] ^= v;
        if(--st[u] == 1) war[u] = war[v] + 1, q[k++] = u;
    }
    int wyn = 0;
    for(int i = 0; i < n; i++) wyn += min(2 * l, ile[i]);
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
