// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zgloszenie (p, k, l) zajmuje miejsca na odcinkach p, p+1, ..., k-1.
// 2. Mozna je przyjac, gdy najwieksza liczba zajetych miejsc na tych odcinkach powiekszona o l nie przekracza m.
// 3. Potrzebne jest drzewo przedzialowe: dodawanie na przedziale i maksimum na przedziale, kazda operacja O(log n).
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

const int M = 1 << 16;
int mx[2 * M], dod[2 * M]; // mx - maksimum poddrzewa razem z dod, dod - dodane do calego wezla

int maks(int a, int b, int v = 1, int l = 0, int r = M - 1){
    if(b < l || r < a) return 0;
    if(a <= l && r <= b) return mx[v];
    int s = (l + r) / 2;
    return max(maks(a, b, 2 * v, l, s), maks(a, b, 2 * v + 1, s + 1, r)) + dod[v];
}

void dodaj(int a, int b, int x, int v = 1, int l = 0, int r = M - 1){
    if(b < l || r < a) return;
    if(a <= l && r <= b){
        mx[v] += x;
        dod[v] += x;
        return;
    }
    int s = (l + r) / 2;
    dodaj(a, b, x, 2 * v, l, s);
    dodaj(a, b, x, 2 * v + 1, s + 1, r);
    mx[v] = max(mx[2 * v], mx[2 * v + 1]) + dod[v];
}

void solve(){
    int n, m, z;
    cin >> n >> m >> z;
    while(z--){
        int p, k, l;
        cin >> p >> k >> l;
        bool ok = maks(p, k - 1) + l <= m;
        if(ok) dodaj(p, k - 1, l);
        cout << (ok ? 'T' : 'N') << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
