// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najmniejsza liczba zjazdow pokrywajacych wszystkie przecinki to rozmiar najwiekszego zbioru przecinek, z ktorych zadne dwie nie leza na jednym zjezdzie (twierdzenie Dilwortha).
// 2. Mapa jest plaska, wiec taki zbior uklada sie z zachodu na wschod. Niech w[e] to najwiekszy taki zbior konczacy sie (od wschodu) na przecince e.
// 3. Na lewo od e lezy obszar ograniczony dwiema drogami w dol: lewa i prawa, o wspolnym poczatku i koncu. Wtedy w[e] = 1 + najwieksze w na lewej drodze obszaru.
// 4. Obszar miedzy przecinkami i-1 oraz i polany v: prawa droga zaczyna sie przecinka i, a dalej idzie zawsze skrajnie na zachod, az trafi na odwiedzona polane. Lewa droga zaczyna sie przecinka i-1, a dalej idzie zawsze skrajnie na wschod.
// 5. Kazda przecinka lezy na brzegu najwyzej dwoch obszarow, wiec calosc jest liniowa.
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

const int N = 5005;
vector<int> g[N], w[N]; // w[v][i] - wartosc i-tej przecinki z v
bool byl[N];
int wynik = 1;

// Idzie z v przecinka i, potem skrajnie na zachod do odwiedzonej polany.
// Nadaje przecinkom wartosc obliczona z lewej drogi i dokancza nowe polany od dolu.
void obszar(int v, int i){
    vector<int> nowe;
    int dol = g[v][i];
    while(!byl[dol]){
        byl[dol] = 1;
        nowe.pb(dol);
        dol = g[dol][0];
    }
    int x = 0;
    if(i > 0){
        x = w[v][i - 1];
        for(int u = g[v][i - 1]; u != dol; u = g[u].back()) x = max(x, w[u].back());
    }
    w[v][i] = ++x;
    for(int u : nowe) w[u][0] = x;
    wynik = max(wynik, x);
    while(!nowe.empty()){
        int u = nowe.back();
        nowe.pop_back();
        for(int j = 1; j < (int)g[u].size(); j++) obszar(u, j);
    }
}

void solve(){
    int n;
    cin >> n;
    for(int i = 1; i < n; i++){
        int k;
        cin >> k;
        g[i].resize(k);
        w[i].resize(k);
        for(int &x : g[i]) cin >> x;
    }
    byl[1] = byl[n] = 1;
    for(int i = 0; i < (int)g[1].size(); i++) obszar(1, i);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
