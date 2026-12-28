// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najpierw liczymy dla kazdego pola kwadrat odleglosci do najblizszego odstraszacza.
// 2. Robimy to osiami: g[x][y] to odleglosc w obrebie kolumny x, a wynik dla pola to minimum po u z (x - u)^2 + g[u][y]^2. To dolna obwiednia parabol, ktora liczymy stosem w czasie liniowym.
// 3. Potem szukamy drogi, na ktorej najmniejsza wartosc jest jak najwieksza. Rozszerzamy sie od startu zawsze polem o najwiekszej wartosci.
// 4. Wartosci sa mniejsze od 2 * 10^6, wiec zamiast kolejki priorytetowej uzywamy kubelkow i idziemy po nich w dol.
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

const int N = 1002, INF = 5000;
int g[N][N], d[N][N];
int kub[2000001], nast[N * N]; // kubelki jako listy pol

void solve(){
    int n, m, px, py, kx, ky, k;
    cin >> n >> m >> px >> py >> kx >> ky >> k;
    for(int x = 1; x <= n; x++) fill(g[x], g[x] + m + 2, INF);
    while(k--){
        int x, y;
        cin >> x >> y;
        g[x][y] = 0;
    }
    for(int x = 1; x <= n; x++){
        for(int y = 2; y <= m; y++) g[x][y] = min(g[x][y], g[x][y - 1] + 1);
        for(int y = m - 1; y >= 1; y--) g[x][y] = min(g[x][y], g[x][y + 1] + 1);
    }
    for(int y = 1; y <= m; y++){
        static int s[N], t[N]; // parabola o wierzcholku s[i] jest najlepsza od t[i]
        int q = 0;
        auto f = [&](int x, int u){ return (x - u) * (x - u) + g[u][y] * g[u][y]; };
        for(int u = 1; u <= n; u++){
            while(q && f(t[q], s[q]) > f(t[q], u)) q--;
            if(!q) s[++q] = u, t[q] = 1;
            else{
                int i = s[q], od = 1 + (u * u - i * i + g[u][y] * g[u][y] - g[i][y] * g[i][y]) / (2 * (u - i));
                if(od <= n) s[++q] = u, t[q] = od;
            }
        }
        for(int x = n; x >= 1; x--){
            d[x][y] = f(x, s[q]);
            if(x == t[q]) q--;
        }
    }
    // d < 0 oznacza pole juz dodane do kubelka
    auto dodaj = [&](int x, int y, int w){
        if(x < 1 || y < 1 || x > n || y > m || d[x][y] < 0) return;
        w = min(w, d[x][y]);
        d[x][y] = -1;
        nast[x * N + y] = kub[w];
        kub[w] = x * N + y;
    };
    int w = d[px][py];
    dodaj(px, py, w);
    while(true){
        while(!kub[w]) w--;
        int x = kub[w] / N, y = kub[w] % N;
        kub[w] = nast[kub[w]];
        if(x == kx && y == ky) break;
        dodaj(x - 1, y, w);
        dodaj(x + 1, y, w);
        dodaj(x, y - 1, w);
        dodaj(x, y + 1, w);
    }
    cout << w << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
