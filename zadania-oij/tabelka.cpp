// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tabelka (tab) - XX OIJ, III etap

    Obserwacje:
    1. Pole 1 i cała tabelka zawsze są prostokątami, więc T_1 = T_N = 1 - inaczej NIE.
    2. Niech a_1 = 1 < a_2 < ... < a_k = N to pozycje jedynek. Prostokąty o tych polach muszą się
       zawierać, więc ich wymiary (h_t, w_t) (h_t * w_t = a_t, h_t <= D, w_t <= S) są niemalejące
       w obu współrzędnych. To jest jedyny warunek - wystarcza on do konstrukcji (obs. 3).
    3. Konstrukcja: każdy prostokąt zaczepiamy w lewym górnym rogu. Przy przejściu h x w -> H x W
       NAJPIERW wpisujemy kolejną liczbę w przeciwległy róg (H-1, W-1), a potem resztę nowych pól
       w dowolnej kolejności. Każdy zbiór pośredni zawiera pola (0, 0) i (H-1, W-1), więc gdyby był
       prostokątem, to całym H x W - zatem żaden pośredni zbiór nie jest prostokątem.
       (Gdy a_{t+1} = a_t + 1, warunek z obs. 2 sam wymusza dołożenie jednego pola do paska 1 x w.)
    4. Szukamy więc ciągu wymiarów - DP po kolejnych jedynkach. Wierzchołki warstwy t to dzielniki
       h liczby a_t. (H, W) jest osiągalny, gdy w poprzedniej warstwie jest osiągalne h spełniające
       h <= H oraz a_{t-1} / h <= W, czyli ceil(a_{t-1} / W) <= h <= H - wyszukiwanie binarne.
       Wierzchołków jest łącznie <= suma liczby dzielników <= N ln N.
    Złożoność: O(N log^2 N).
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

void solve(){
    int n, D, S;
    string T;
    cin >> n >> D >> S >> T;
    if(T[0] != '1' || T[n - 1] != '1'){ cout << "NIE" << endl; return; } // obs. 1

    vector<int> a; // pola kolejnych prostokątów = pozycje jedynek
    for(int i = 1; i <= n; i++) if(T[i - 1] == '1') a.pb(i);
    int k = a.size();

    // dv[x] = możliwe wysokości h prostokąta o polu x: h | x, h <= D, x / h <= S (rosnąco)
    vector<char> potrzebne(n + 1, 0);
    for(int x : a) potrzebne[x] = 1;
    vector<vector<int>> dv(n + 1);
    for(int h = 1; h <= D; h++)
        for(int x = h; x <= n; x += h)
            if(potrzebne[x] && x / h <= S) dv[x].pb(h);

    // par[t][i] = indeks poprzednika w warstwie t-1, albo -1 gdy wierzchołek nieosiągalny (obs. 4)
    vector<vector<int>> par(k);
    par[0] = {0}; // prostokąt 1 x 1
    for(int t = 1; t < k; t++){
        auto &C = dv[a[t]], &PC = dv[a[t - 1]];
        vector<int> osiag; // osiągalne indeksy poprzedniej warstwy (rosnące h)
        for(int i = 0; i < (int)PC.size(); i++) if(par[t - 1][i] != -1) osiag.pb(i);
        par[t].assign(C.size(), -1);
        for(int j = 0; j < (int)C.size(); j++){
            int H = C[j], W = a[t] / H;
            int lo = (a[t - 1] + W - 1) / W; // najmniejsze h, dla którego szerokość a_{t-1} / h <= W
            auto it = lower_bound(osiag.begin(), osiag.end(), lo, [&](int i, int v){ return PC[i] < v; });
            if(it != osiag.end() && PC[*it] <= H) par[t][j] = *it;
        }
    }
    if(par[k - 1][0] == -1){ cout << "NIE" << endl; return; } // jedyny kandydat na końcu to D x S

    // odtwarzamy wysokości prostokątów
    vector<int> hh(k);
    for(int t = k - 1, i = 0; t >= 0; i = par[t][i], t--) hh[t] = dv[a[t]][i];

    // wypełniamy tabelkę (obs. 3)
    vector<vector<int>> g(D, vector<int>(S, 0));
    int cnt = 0;
    g[0][0] = ++cnt;
    for(int t = 1; t < k; t++){
        int h = hh[t - 1], w = a[t - 1] / h, H = hh[t], W = a[t] / H;
        g[H - 1][W - 1] = ++cnt; // najpierw przeciwległy róg
        // potem reszta nowych pól: wiersze [0, h) x kolumny [w, W) oraz wiersze [h, H) x kolumny [0, W);
        // wiersze r < h odwiedzamy tylko gdy w < W - inaczej np. dla S = 1 byłoby O(N^2)
        for(int r = (w < W ? 0 : h); r < H; r++)
            for(int c = (r < h ? w : 0); c < W; c++)
                if(!g[r][c]) g[r][c] = ++cnt;
    }

    cout << "TAK" << endl;
    for(int r = 0; r < D; r++)
        for(int c = 0; c < S; c++) cout << g[r][c] << " \n"[c == S - 1];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
