// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Puzzle (puz) - XVI OIJ, I etap

    Obserwacje:
    1. Obcinamy puste wiersze i kolumny - zostaje prostokąt otaczający element. Każdy element
       ma 8 ustawień (4 obroty, z odbiciem lub bez).
    2. Elementy pasują <=> da się je złożyć (bez nakładania) w pełny prostokąt R.
    3. Oba elementy są spójne i bez dziur, więc każdy dotyka brzegu R jednym spójnym kawałkiem
       brzegu. Rogi R dzielą się zatem na dwie spójne grupy i któryś element zawiera
       dwa sąsiednie rogi R.
    4. Obracając cały układ, możemy przyjąć, że element Q zawiera lewy i prawy górny róg R.
       Wtedy prostokąt otaczający Q zaczyna się w (0, 0) i ma szerokość W równą szerokości R,
       a wysokość R to H = (pole1 + pole2) / W. Ustawienie Q w R jest więc wyznaczone.
    5. Drugi element musi być dokładnie dopełnieniem Q w R: wyliczamy je, obcinamy i porównujemy
       z 8 ustawieniami drugiego elementu.
    6. Sprawdzamy oba wybory Q i wszystkie jego ustawienia z zajętymi oboma górnymi rogami.
    Złożoność: O(16 * 9 * (pole1 + pole2)) na pudełko.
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

typedef vector<string> grid;

// prostokąt otaczający pola 'X' (obs. 1)
grid crop(const grid &g){
    int h = g.size(), w = g[0].size();
    int r0 = h, r1 = -1, c0 = w, c1 = -1;
    for(int r = 0; r < h; r++)
        for(int c = 0; c < w; c++)
            if(g[r][c] == 'X') r0 = min(r0, r), r1 = max(r1, r), c0 = min(c0, c), c1 = max(c1, c);
    grid res;
    for(int r = r0; r <= r1; r++) res.pb(g[r].substr(c0, c1 - c0 + 1));
    return res;
}

// obrót o 90 stopni zgodnie z ruchem wskazówek zegara
grid rot(const grid &g){
    int h = g.size(), w = g[0].size();
    grid res(w, string(h, '.'));
    for(int r = 0; r < h; r++)
        for(int c = 0; c < w; c++) res[c][h - 1 - r] = g[r][c];
    return res;
}

// wszystkie 8 ustawień elementu
vector<grid> orientations(grid g){
    vector<grid> res;
    for(int f = 0; f < 2; f++){
        for(int i = 0; i < 4; i++) res.pb(g), g = rot(g);
        for(auto &row : g) reverse(row.begin(), row.end()); // odbicie lustrzane
    }
    return res;
}

int area(const grid &g){
    int s = 0;
    for(auto &row : g) s += count(row.begin(), row.end(), 'X');
    return s;
}

grid readPiece(){
    int h, w;
    cin >> h >> w;
    grid g(h);
    for(auto &row : g) cin >> row;
    return crop(g);
}

// czy Q z lewym i prawym górnym rogiem R razem z którymś ustawieniem drugiego elementu daje R
bool fits(const grid &q, const vector<grid> &other, int total){
    int h = q.size(), w = q[0].size();
    if(q[0][0] != 'X' || q[0][w - 1] != 'X' || total % w != 0) return false; // obs. 4
    int H = total / w;
    if(H < h) return false;
    grid rest(H, string(w, 'X')); // dopełnienie Q w prostokącie H x w (obs. 5)
    for(int r = 0; r < h; r++)
        for(int c = 0; c < w; c++)
            if(q[r][c] == 'X') rest[r][c] = '.';
    rest = crop(rest);
    for(auto &o : other) if(o == rest) return true;
    return false;
}

void solve(){
    grid a = readPiece(), b = readPiece();
    int total = area(a) + area(b);
    vector<grid> oa = orientations(a), ob = orientations(b);
    bool ok = false;
    for(auto &q : oa) ok = ok || fits(q, ob, total); // Q = pierwszy element (obs. 6)
    for(auto &q : ob) ok = ok || fits(q, oa, total); // Q = drugi element
    cout << (ok ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    int t;
    cin >> t;
    while(t--) solve();
}
