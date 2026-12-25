// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Tniemy wielokat pionowymi liniami przez pionowe boki na O(n) prostokatow. Wielokat nie ma dziur,
//    wiec graf sasiedztwa prostokatow jest drzewem i droga przechodzi przez jednoznaczny ciag przejsc.
// 2. Przejscie to pionowy odcinek (x, lo..hi). Ruch w poziomie miedzy kolejnymi przejsciami jest wymuszony.
// 3. W pionie ruszamy sie leniwie: tylko tyle, zeby trafic w nastepne przejscie. To optymalne, bo kazda inna
//    droga musi nadrobic te sama roznice. Obie skladowe sa wiec najmniejsze naraz.
// 4. Prostokaty budujemy zamiatajac po x: trzymamy posortowane y poziomych bokow, kolejne pary to przedzialy
//    wnetrza. Przedzial bez zmian przedluza stary prostokat, zmieniony tworzy nowy.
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

struct Prost{ int x1, x2, y1, y2; };
struct Przejscie{ int dokad, x, lo, hi; };
vector<Prost> pr;
vector<vector<Przejscie>> g;

// numer dowolnego prostokata zawierajacego punkt
int znajdz(int x, int y){
    for(int i = 0; ; i++)
        if(pr[i].x1 <= x && x <= pr[i].x2 && pr[i].y1 <= y && y <= pr[i].y2) return i;
}

void solve(){
    int n;
    cin >> n;
    vector<int> px(n), py(n);
    for(int i = 0; i < n; i++) cin >> px[i] >> py[i];
    int sx, sy, tx, ty;
    cin >> sx >> sy >> tx >> ty;

    // dla kazdego x: y konczacych sie i zaczynajacych sie poziomych bokow
    map<int, pair<vector<int>, vector<int>>> zd;
    for(int i = 0; i < n; i++){
        int j = (i + 1) % n;
        if(py[i] != py[j] || px[i] == px[j]) continue;
        zd[max(px[i], px[j])].first.pb(py[i]);
        zd[min(px[i], px[j])].second.pb(py[i]);
    }

    set<int> ys;
    vector<int> stare;                  // prostokaty dotykajace zamiatajacej prostej z lewej
    for(auto &[x, z] : zd){
        for(int y : z.first) ys.erase(y);
        for(int y : z.second) ys.insert(y);
        vector<int> nowe;
        size_t j = 0;
        for(auto it = ys.begin(); it != ys.end(); ){
            int lo = *it++, hi = *it++;
            while(j < stare.size() && pr[stare[j]].y2 <= lo) j++;
            if(j < stare.size() && pr[stare[j]].y1 == lo && pr[stare[j]].y2 == hi){
                nowe.pb(stare[j]);      // przedzial bez zmian
                continue;
            }
            int c = pr.size();
            pr.pb({x, INT_MAX, lo, hi});
            g.pb({});
            nowe.pb(c);
            for(size_t k = j; k < stare.size() && pr[stare[k]].y1 < hi; k++){
                int s = stare[k], a = max(lo, pr[s].y1), b = min(hi, pr[s].y2);
                g[c].pb({s, x, a, b});
                g[s].pb({c, x, a, b});
            }
        }
        // prostokaty, ktore nie przeszly dalej, koncza sie na x
        for(int s : stare) pr[s].x2 = x;
        for(int s : nowe) pr[s].x2 = INT_MAX;
        stare = nowe;
    }

    // BFS od skarbu: ku[v] to przejscie prowadzace z v w strone skarbu
    int s = znajdz(sx, sy), t = znajdz(tx, ty);
    vector<Przejscie> ku(pr.size(), {-1, 0, 0, 0});
    vector<int> q = {t};
    ku[t].dokad = t;
    for(size_t i = 0; i < q.size(); i++)
        for(auto &e : g[q[i]])
            if(ku[e.dokad].dokad == -1){
                ku[e.dokad] = {q[i], e.x, e.lo, e.hi};
                q.pb(e.dokad);
            }

    int wyn = 0;
    while(s != t){
        auto e = ku[s];
        int y = min(max(sy, e.lo), e.hi);       // najblizszy punkt przejscia
        wyn += abs(sx - e.x) + abs(sy - y);
        sx = e.x;
        sy = y;
        s = e.dokad;
    }
    cout << wyn + abs(sx - tx) + abs(sy - ty) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
