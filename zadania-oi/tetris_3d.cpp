// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Nowy klocek zatrzymuje sie na wysokosci rownej maksimum pod nim, a potem caly jego prostokat ma wysokosc maksimum + w.
// 2. Nowa wysokosc jest wieksza od wszystkich pod klockiem, wiec ustawienie na prostokacie to to samo co operacja "max z wartoscia".
// 3. Uzywamy drzewa przedzialowego drzew przedzialowych z operacjami: max na prostokacie i zapytanie o max prostokata, obie w O(log^2).
// 4. Nie spychamy znacznikow. W kazdym wezle trzymamy maksimum poddrzewa (mx) oraz wartosc, ktora objela caly przedzial wezla (zn).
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

const int P = 1024;

// drzewo po szerokosci
struct drzewo{
    int mx[2 * P], zn[2 * P];
    void ustaw(int v, int l, int p, int a, int b, int w){
        mx[v] = max(mx[v], w);
        if(a <= l && p <= b){
            zn[v] = max(zn[v], w);
            return;
        }
        int s = (l + p) / 2;
        if(a <= s) ustaw(2 * v, l, s, a, b, w);
        if(b > s) ustaw(2 * v + 1, s + 1, p, a, b, w);
    }
    int pytaj(int v, int l, int p, int a, int b){
        if(a <= l && p <= b) return mx[v];
        int s = (l + p) / 2, r = zn[v];
        if(a <= s) r = max(r, pytaj(2 * v, l, s, a, b));
        if(b > s) r = max(r, pytaj(2 * v + 1, s + 1, p, a, b));
        return r;
    }
} mx[2 * P], zn[2 * P]; // to samo po dlugosci: kazdy wezel ma swoje drzewo

int y1_, y2_; // zakres szerokosci klocka

void ustaw(int v, int l, int p, int a, int b, int w){
    mx[v].ustaw(1, 0, P - 1, y1_, y2_, w);
    if(a <= l && p <= b){
        zn[v].ustaw(1, 0, P - 1, y1_, y2_, w);
        return;
    }
    int s = (l + p) / 2;
    if(a <= s) ustaw(2 * v, l, s, a, b, w);
    if(b > s) ustaw(2 * v + 1, s + 1, p, a, b, w);
}

int pytaj(int v, int l, int p, int a, int b){
    if(a <= l && p <= b) return mx[v].pytaj(1, 0, P - 1, y1_, y2_);
    int s = (l + p) / 2, r = zn[v].pytaj(1, 0, P - 1, y1_, y2_);
    if(a <= s) r = max(r, pytaj(2 * v, l, s, a, b));
    if(b > s) r = max(r, pytaj(2 * v + 1, s + 1, p, a, b));
    return r;
}

void solve(){
    int D, S, n;
    cin >> D >> S >> n;
    while(n--){
        int d, s, w, x, y;
        cin >> d >> s >> w >> x >> y;
        y1_ = y;
        y2_ = y + s - 1;
        ustaw(1, 0, P - 1, x, x + d - 1, pytaj(1, 0, P - 1, x, x + d - 1) + w);
    }
    cout << mx[1].mx[1] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
