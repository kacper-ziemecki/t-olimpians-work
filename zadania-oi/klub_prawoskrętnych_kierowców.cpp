// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. To, gdzie mozna jechac dalej, zalezy od pola i kierunku, w ktorym na nie wjechalismy - stan (wiersz, kolumna, kierunek).
// 2. Z kazdego stanu sa najwyzej 2 ruchy: prosto albo w prawo. Z pola A mozna ruszyc w dowolna strone.
// 3. Wszystkie ruchy maja dlugosc 1, wiec najkrotsza droge znajduje BFS (do 40 000 stanow).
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

const int DW[] = {-1, 0, 1, 0}, DK[] = {0, 1, 0, -1}; // gora, prawo, dol, lewo - zgodnie z zegarem
int pop[100 * 100 * 4];

void solve(){
    int n, m, aw, ak, bw, bk;
    cin >> n >> m;
    vector<string> t(n);
    for(auto &s : t) cin >> s;
    cin >> aw >> ak >> bw >> bk;
    aw--, ak--, bw--, bk--;

    auto stan = [&](int w, int k, int d){ return (w * m + k) * 4 + d; };
    fill(pop, pop + n * m * 4, -2); // -2 = nieodwiedzony, -1 = poczatek
    vector<int> kol;
    if(t[aw][ak] == '0')
        for(int d = 0; d < 4; d++){
            kol.pb(stan(aw, ak, d));
            pop[kol.back()] = -1;
        }

    for(int i = 0; i < (int)kol.size(); i++){
        int v = kol[i], w = v / 4 / m, k = v / 4 % m;
        if(w == bw && k == bk){ // odtwarzanie drogi
            vector<int> droga;
            for(int x = v; x != -1; x = pop[x]) droga.pb(x / 4);
            reverse(droga.begin(), droga.end());
            cout << droga.size() << endl;
            for(int x : droga) cout << x / m + 1 << ' ' << x % m + 1 << endl;
            return;
        }
        for(int o = 0; o < 2; o++){ // prosto, w prawo
            int d = (v + o) % 4; // v % 4 to kierunek w stanie v
            int nw = w + DW[d], nk = k + DK[d];
            if(nw < 0 || nk < 0 || nw >= n || nk >= m || t[nw][nk] != '0') continue;
            int u = stan(nw, nk, d);
            if(pop[u] == -2) pop[u] = v, kol.pb(u);
        }
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
