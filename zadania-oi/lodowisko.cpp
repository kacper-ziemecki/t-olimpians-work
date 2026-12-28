// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Punkty postoju to tylko start i miejsca zatrzymania na scianach, a takich punktow jest O(liczba scian).
// 2. Przeszkoda jest obchodzona zgodnie z zegarem, wiec wnetrze jest po prawej: sciana w gore zatrzymuje jazde w prawo, sciana w prawo jazde w dol itd.
// 3. Sciana dziala razem z koncami, wiec zatrzymuje tez uderzenie w sam rog.
// 4. Stojac juz na wystajacym rogu mozna ruszyc dalej wzdluz przeszkody. Na rogu wkleslym nie mozna.
// 5. Pierwsza sciane na torze znajduje drzewo przedzialowe: w wezlach sa posortowane polozenia scian, szukamy binarnie.
// 6. Klucz sciany to 2 * polozenie na calej szerokosci i 2 * polozenie + 1 tam, gdzie sciana blokuje nawet stojacego przy niej. Szukamy klucza > 2 * nasze polozenie.
// 7. BFS po punktach liczy najmniejsza liczbe slizgow. Jesli cel lezy na torze przed sciana, konczymy.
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

const int M = 1 << 14, BRAK = INT_MAX;
vector<int> drz[4][2 * M]; // klucze scian dla kazdego kierunku jazdy
bitset<10001 * 10001> byl;

void dodaj(int k, int l, int r, int klucz){ // sciana zajmuje w poprzek przedzial [l, r]
    if(l > r) return;
    for(l += M, r += M + 1; l < r; l /= 2, r /= 2){
        if(l & 1) drz[k][l++].pb(klucz);
        if(r & 1) drz[k][--r].pb(klucz);
    }
}

int szukaj(int k, int bok, int klucz){ // najmniejszy klucz wiekszy od podanego
    int wyn = BRAK;
    for(int v = bok + M; v; v /= 2){
        auto it = upper_bound(drz[k][v].begin(), drz[k][v].end(), klucz);
        if(it != drz[k][v].end()) wyn = min(wyn, *it);
    }
    return wyn;
}

void solve(){
    const int dx[] = {1, 0, -1, 0}, dy[] = {0, -1, 0, 1}; // prawo, dol, lewo, gora
    int sx, sy, tx, ty, s;
    cin >> sx >> sy >> tx >> ty >> s;
    while(s--){
        int r;
        cin >> r;
        vector<pair<int,int>> p(r);
        for(auto &q : p) cin >> q.first >> q.second;
        // skret w lewo przy obchodzeniu zgodnie z zegarem to rog wklesly
        vector<bool> wkl(r);
        for(int i = 0; i < r; i++){
            auto a = p[(i + r - 1) % r], b = p[i], c = p[(i + 1) % r];
            wkl[i] = (b.first - a.first) * (c.second - b.second) - (b.second - a.second) * (c.first - b.first) > 0;
        }
        for(int i = 0; i < r; i++){
            int j = (i + 1) % r;
            auto a = p[i], b = p[j];
            bool pion = a.first == b.first;
            int u = pion ? a.second : a.first, v = pion ? b.second : b.first; // konce w poprzek
            int k = pion ? (u < v ? 0 : 2) : (u < v ? 1 : 3);
            int poz = a.first * dx[k] + a.second * dy[k];
            bool wu = wkl[i], wv = wkl[j];
            if(u > v) swap(u, v), swap(wu, wv);
            dodaj(k, u, v, 2 * poz);
            dodaj(k, u + !wu, v - !wv, 2 * poz + 1);
        }
    }
    for(auto &d : drz) for(auto &v : d) sort(v.begin(), v.end());

    queue<array<int, 3>> q; // x, y, liczba slizgow
    q.push({sx, sy, 0});
    while(!q.empty()){
        auto [x, y, dist] = q.front();
        q.pop();
        for(int k = 0; k < 4; k++){
            bool poziomo = dy[k] == 0;
            int poz = x * dx[k] + y * dy[k], bok = poziomo ? y : x;
            int stop = szukaj(k, bok, 2 * poz);
            if(stop != BRAK) stop >>= 1; // z klucza na polozenie
            // czy po drodze jest cel
            int cel = tx * dx[k] + ty * dy[k];
            if((poziomo ? ty : tx) == bok && poz <= cel && cel <= stop){
                cout << dist + 1 << endl;
                return;
            }
            if(stop == BRAK) continue; // wypadniecie z lodowiska
            int nx = poziomo ? stop * dx[k] : x, ny = poziomo ? y : stop * dy[k];
            if(byl[nx * 10001 + ny]) continue;
            byl[nx * 10001 + ny] = 1;
            q.push({nx, ny, dist + 1});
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
