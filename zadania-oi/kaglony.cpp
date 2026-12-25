// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Graf jest kaglonem dokladnie wtedy, gdy mozna go zmniejszyc do jednej komorki usuwajac po kolei blizniakow: komorki u, v o tych samych sasiadach (nie liczac samych u i v). Kolejnosc nie ma znaczenia.
// 2. Kazda komorka dostaje losowa 64-bitowa liczbe. h[v] to suma liczb sasiadow. Blizniacy niepolaczeni maja rowne h[v], a polaczeni rowne h[v] + los[v].
// 3. Oba klucze kazdej komorki trzymamy w tablicy haszujacej. Jesli klucz jest zajety przez inna zywa komorke, to mamy blizniaka i usuwamy v.
// 4. Po usunieciu v zmieniaja sie tylko klucze jego sasiadow, wiec trzeba sprawdzic je ponownie. Razem O(n + m).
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

typedef unsigned long long ull;
const int R = 1 << 20;
mt19937_64 los(712367);
ull klucz[R], h[10005], r[10005];
int kto[R]; // tablica haszujaca z adresowaniem otwartym: klucz -> komorka
bool zyje[10005], czeka[10005];

// wpisuje v pod klucz k; zwraca false, gdy ma go juz inna zywa komorka
bool wpisz(int v, ull k){
    int i = k >> 44;
    while(kto[i] && klucz[i] != k) i = (i + 1) % R;
    int u = kto[i];
    if(u && u != v && zyje[u] && (h[u] == k || h[u] + r[u] == k)) return 0;
    klucz[i] = k;
    kto[i] = v;
    return 1;
}

bool kaglon(){
    int n, m;
    cin >> n >> m;
    memset(kto, 0, sizeof kto);
    vector<vector<int>> g(n + 1);
    vector<int> q; // komorki do sprawdzenia
    for(int i = 1; i <= n; i++) h[i] = 0, r[i] = los(), zyje[i] = czeka[i] = 1, q.pb(i);
    while(m--){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        g[b].pb(a);
        h[a] += r[b];
        h[b] += r[a];
    }
    int ile = n;
    while(!q.empty()){
        int v = q.back();
        q.pop_back();
        czeka[v] = 0;
        if(!zyje[v] || (wpisz(v, h[v]) && wpisz(v, h[v] + r[v]))) continue;
        zyje[v] = 0; // v ma blizniaka
        ile--;
        for(int u : g[v]) if(zyje[u]){
            h[u] -= r[v];
            if(!czeka[u]) czeka[u] = 1, q.pb(u);
        }
    }
    return ile == 1;
}

void solve(){
    int k;
    cin >> k;
    while(k--) cout << (kaglon() ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
