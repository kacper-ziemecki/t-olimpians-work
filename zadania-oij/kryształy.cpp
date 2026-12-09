// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kryształy (krysztaly) - IX OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Warstwa d+1 kryształu o środku (i, j) to pierścień komórek w odległości (Manhattan) d od kwadratu
       2x2. Składa się z 4 odcinków na przekątnych (po d+1 komórek) połączonych 4 parami sąsiadów:
       góra (i-d, j)-(i-d, j+1), prawo (i, j+1+d)-(i+1, j+1+d), dół, lewo.
    2. Pierścień jest spójny <=> mieści się w siatce, każdy odcinek przekątnej jest jednolity i każda
       para łącząca ma równe litery. Promień K = min po wszystkich warunkach z "ile pierwszych d jest ok".
    3. Pary: dla pary górnej warunek dla d = 0..D-1 to D kolejnych równych par poziomych w górę od
       wiersza i - liczymy długości serii (w górę, w dół, w lewo, w prawo).
    4. Odcinki: wszystkie górne-prawe kończą się w wierszu i, w kolumnach c = j+1+d. Odcinek jest
       jednolity <=> seria w górę-w lewo z (i, c) ma długość >= c - j, czyli c - run[c] <= j.
       Pierwsze złe c to min c z c - run[c] >= j + 1 - minimum na sufiksie po wartościach. Pozostałe
       trzy odcinki analogicznie (wiersz i lub i+1, seria w odpowiednim kierunku).
    Złożoność: O(N * M).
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

int N, M;

// D[j] = ile kolejnych c = j+1, j+2, ... spełnia run[c] >= c - j
vector<int> limitPrawo(const short *run){
    vector<int> best(M + 2, M); // best[v + 1] = najmniejsze c, dla którego c - run[c] = v
    for(int c = 0; c < M; c++) best[c - run[c] + 1] = min(best[c - run[c] + 1], c);
    for(int v = M; v >= 0; v--) best[v] = min(best[v], best[v + 1]);
    vector<int> D(M);
    for(int j = 0; j < M; j++) D[j] = best[j + 2] - j - 1;
    return D;
}

// D[j] = ile kolejnych c = j, j-1, ... spełnia run[c] >= j - c + 1
vector<int> limitLewo(const short *run){
    vector<int> P(M + 1, -1); // P[v] = największe c, dla którego c + run[c] <= v
    for(int c = 0; c < M; c++) P[c + run[c]] = max(P[c + run[c]], c);
    for(int v = 1; v <= M; v++) P[v] = max(P[v], P[v - 1]);
    vector<int> D(M);
    for(int j = 0; j < M; j++) D[j] = j - P[j];
    return D;
}

void solve(){
    cin >> N >> M;
    vector<string> g(N);
    for(auto &s : g) cin >> s;
    auto id = [&](int r, int c){ return r * M + c; };
    // serie jednakowych liter po przekątnych: UL (w górę-lewo), UR, DL, DR
    vector<short> UL(N * M, 1), UR(N * M, 1), DL(N * M, 1), DR(N * M, 1);
    for(int r = 1; r < N; r++) for(int c = 0; c < M; c++){
        if(c > 0 && g[r][c] == g[r-1][c-1]) UL[id(r, c)] = UL[id(r-1, c-1)] + 1;
        if(c < M-1 && g[r][c] == g[r-1][c+1]) UR[id(r, c)] = UR[id(r-1, c+1)] + 1;
    }
    for(int r = N-2; r >= 0; r--) for(int c = 0; c < M; c++){
        if(c > 0 && g[r][c] == g[r+1][c-1]) DL[id(r, c)] = DL[id(r+1, c-1)] + 1;
        if(c < M-1 && g[r][c] == g[r+1][c+1]) DR[id(r, c)] = DR[id(r+1, c+1)] + 1;
    }
    // serie równych par: poziomych (r,c)-(r,c+1) w górę/dół, pionowych (r,c)-(r+1,c) w lewo/prawo
    vector<short> gora(N * M, 0), dol(N * M, 0), lewo(N * M, 0), prawo(N * M, 0);
    for(int r = 0; r < N; r++) for(int c = 0; c + 1 < M; c++)
        if(g[r][c] == g[r][c+1]) gora[id(r, c)] = (r ? gora[id(r-1, c)] : 0) + 1;
    for(int r = N-1; r >= 0; r--) for(int c = 0; c + 1 < M; c++)
        if(g[r][c] == g[r][c+1]) dol[id(r, c)] = (r < N-1 ? dol[id(r+1, c)] : 0) + 1;
    for(int r = 0; r + 1 < N; r++){
        for(int c = 0; c < M; c++) if(g[r][c] == g[r+1][c]) lewo[id(r, c)] = (c ? lewo[id(r, c-1)] : 0) + 1;
        for(int c = M-1; c >= 0; c--) if(g[r][c] == g[r+1][c]) prawo[id(r, c)] = (c < M-1 ? prawo[id(r, c+1)] : 0) + 1;
    }
    string out;
    for(int i = 0; i + 1 < N; i++){
        // ograniczenia od czterech odcinków przekątnych
        vector<int> tr = limitPrawo(&UL[id(i, 0)]), tl = limitLewo(&UR[id(i, 0)]);
        vector<int> br = limitPrawo(&DL[id(i+1, 0)]), bl = limitLewo(&DR[id(i+1, 0)]);
        for(int j = 0; j + 1 < M; j++){
            int K = min({i, N-2-i, j, M-2-j}) + 1; // pierścień musi mieścić się w siatce
            K = min({K, (int)gora[id(i, j)], (int)dol[id(i+1, j)], (int)lewo[id(i, j)], (int)prawo[id(i, j+1)]});
            K = min({K, tr[j], tl[j], br[j], bl[j]});
            out += to_string(K);
            out += (j + 2 < M ? ' ' : '\n');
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
