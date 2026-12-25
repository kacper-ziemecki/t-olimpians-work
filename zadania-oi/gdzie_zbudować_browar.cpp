// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Do kazdego miasta wieziemy piwo krotsza z dwoch stron okregu.
// 2. Rozwijamy okrag na linie i powtarzamy miasta dwa razy. Wtedy miasta blizsze w prawo od i tworza spojny przedzial [i, k].
// 3. Gdy i rosnie, k tez nie maleje, wiec wystarcza dwa wskazniki.
// 4. Koszt przedzialu liczymy z sum prefiksowych zapotrzebowania z oraz z * pozycja.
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

typedef long long ll;
ll poz[20005], sz[20005], szp[20005]; // pozycja, sumy prefiksowe z oraz z * pozycja
int z[10005], d[10005];

void solve(){
    int n;
    cin >> n;
    ll D = 0; // dlugosc autostrady
    for(int i = 0; i < n; i++){
        cin >> z[i] >> d[i];
        D += d[i];
    }
    for(int i = 0; i < 2 * n; i++){
        if(i) poz[i] = poz[i - 1] + d[(i - 1) % n];
        sz[i + 1] = sz[i] + z[i % n];
        szp[i + 1] = szp[i] + z[i % n] * poz[i];
    }
    ll wyn = LLONG_MAX;
    int k = 0; // pierwsze miasto, do ktorego blizej jest w lewo
    for(int i = 0; i < n; i++){
        while(k < i + n && 2 * (poz[k] - poz[i]) <= D) k++;
        ll prawo = szp[k] - szp[i] - poz[i] * (sz[k] - sz[i]);
        ll lewo = (poz[i] + D) * (sz[i + n] - sz[k]) - (szp[i + n] - szp[k]);
        wyn = min(wyn, prawo + lewo);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
