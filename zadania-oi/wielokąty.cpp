// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przekatna (a, b), a < b, odcina wierzcholki a, a+1, ..., b. Przetwarzamy przekatne od najkrotszej (b - a),
//    wtedy wszystko, co lezy wewnatrz odcinanej czesci, jest juz odciete wczesniej.
// 2. nast[v] = kolejny wierzcholek na brzegu pozostalego wielokata. Idac od a do b liczymy boki odcinanej czesci,
//    po czym ustawiamy nast[a] = b.
// 3. Kazdy wierzcholek jest usuwany najwyzej raz, wiec po sortowaniu calosc dziala liniowo.
// 4. Na koncu zostaje jeszcze wielokat zawierajacy bok (1, n).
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
    int n, k;
    cin >> n >> k;
    vector<pair<int, int>> p(k);
    for(auto &x : p){
        cin >> x.first >> x.second;
        if(x.first > x.second) swap(x.first, x.second);
    }
    sort(p.begin(), p.end(), [](auto &x, auto &y){ return x.second - x.first < y.second - y.first; });
    p.pb({1, n}); // ostatnia, pozostala czesc

    vector<int> nast(n + 1);
    for(int i = 1; i <= n; i++) nast[i] = i + 1;
    int wyn = 0;
    for(auto &x : p){
        int boki = 1; // sama przekatna
        for(int v = x.first; v != x.second; v = nast[v]) boki++;
        nast[x.first] = x.second;
        wyn = max(wyn, boki);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
