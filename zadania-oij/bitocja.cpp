// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Bitocja (bit) - I OIG, etap III

    Obserwacje:
    1. n <= 100, więc trzymamy macierz odległości wszystkich par (Floyd-Warshall na start).
    2. Nowa droga (a, b, w) skraca dojazd wtedy i tylko wtedy, gdy
       d(1, a) + w + d(b, n) < d(1, n) lub d(1, b) + w + d(a, n) < d(1, n).
    3. Po przyjęciu drogi poprawiamy macierz w O(n^2):
       d(i, j) = min(d(i, j), d(i, a) + w + d(b, j), d(i, b) + w + d(a, j))
       - nowa najkrótsza ścieżka używa nowej drogi co najwyżej raz. Wiersz i może się
       zmienić tylko, gdy d(i, a) + w < d(i, b) lub d(i, b) + w < d(i, a) (nierówność
       trójkąta), więc pozostałe wiersze pomijamy. Liczymy na int (sumy < 2^31).
    Złożoność: O(n^3 + m n^2) w najgorszym przypadku, zwykle dużo mniej.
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

const int INF = 1000000000, MAXN = 101;
int d[MAXN][MAXN];

void solve(){
    int n, k, m;
    cin >> n >> k >> m;
    for(int i = 1; i <= n; i++)
        for(int j = 1; j <= n; j++) d[i][j] = (i == j ? 0 : INF);
    for(int i = 0; i < k; i++){
        int a, b, w;
        cin >> a >> b >> w;
        if(w < d[a][b]) d[a][b] = d[b][a] = w;
    }
    for(int t = 1; t <= n; t++)
        for(int i = 1; i <= n; i++){
            int dit = d[i][t];
            if(dit == INF) continue;
            for(int j = 1; j <= n; j++) d[i][j] = min(d[i][j], dit + d[t][j]);
        }
    string out;
    for(int q = 0; q < m; q++){
        int a, b, w;
        cin >> a >> b >> w;
        // sumy do ok. 2 * 10^9 + 10^6 - mieszczą się w int
        int przez = min(d[1][a] + w + d[b][n], d[1][b] + w + d[a][n]);
        if(przez >= d[1][n]){
            out += "0\n";
            continue;
        }
        out += "1\n";
        for(int i = 1; i <= n; i++){
            int x = d[i][a] + w, y = d[i][b] + w; // dojście do b (przez a) i do a (przez b)
            if(x >= d[i][b] && y >= d[i][a]) continue; // wiersz i się nie zmieni
            int *di = d[i], *db = d[b], *da = d[a];
            for(int j = 1; j <= n; j++){
                int v = min(x + db[j], y + da[j]);
                if(v < di[j]) di[j] = v;
            }
        }
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
