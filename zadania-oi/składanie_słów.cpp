// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. f[i][p] = liczba sposobow ulozenia wzorca od pozycji p za pomoca slow o numerach i, i+1, ..., k.
// 2. Slowo i albo pomijamy (f[i+1][p]), albo bierzemy, jesli pasuje od pozycji p (f[i+1][p + dlugosc]).
// 3. Wynikow moze byc bardzo duzo, wiec obcinamy je do 1 000 000.
// 4. Rozwiazanie odtwarzamy zachlannie: bierzemy slowo, jesli po jego wzieciu zostaje co najmniej jeden sposob.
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

int f[205][155];

void solve(){
    string w;
    int k;
    cin >> w >> k;
    vector<string> c(k);
    for(auto &s : c) cin >> s;
    int n = w.size();

    auto pasuje = [&](int i, int p){ return w.compare(p, c[i].size(), c[i]) == 0; };
    f[k][n] = 1;
    for(int i = k - 1; i >= 0; i--)
        for(int p = 0; p <= n; p++){
            f[i][p] = f[i + 1][p];
            if(pasuje(i, p)) f[i][p] = min(1000000, f[i][p] + f[i + 1][p + c[i].size()]);
        }

    if(!f[0][0]){
        cout << "NIE" << endl;
        return;
    }
    cout << f[0][0] << endl;
    for(int i = 0, p = 0; i < k; i++)
        if(pasuje(i, p) && f[i + 1][p + c[i].size()]){
            cout << i + 1 << endl;
            p += c[i].size();
        }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
