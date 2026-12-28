// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy najmniejszej liczby polaczen takich, ze kazda czesc dotyka przynajmniej jednego z nich. Dwa polaczenia doprowadzajace prad tez sie licza.
// 2. Dla kazdego ukladu wystarczy tablica f[a][b]: najmniejsza liczba gornych polaczen w srodku, gdy lewe zewnetrzne polaczenie jest na gorze (a = 1) lub nie, i tak samo prawe (b).
// 3. Szeregowo: laczymy po polaczeniu srodkowym, g[a][c] = min po b z g[a][b] + b + f[b][c].
// 4. Rownolegle: polaczenia skladowych dochodza do czesci rozgalezionych. h[p][q] to najmniejszy koszt, gdy z lewej (p) i z prawej (q) jest juz jakies gorne polaczenie.
// 5. Opis przetwarzamy rekurencyjnie w trakcie czytania, wiec pamiec zalezy tylko od glebokosci.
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

const int INF = 5e8;

// szybkie wczytywanie
char buf[1 << 16];
int dl, gdzie;
int znak(){
    if(gdzie == dl){
        dl = fread(buf, 1, sizeof buf, stdin);
        gdzie = 0;
        if(!dl) return -1;
    }
    return buf[gdzie++];
}
int liczba(){
    int c = znak(), x = 0;
    while(c < '0') c = znak();
    for(; c >= '0'; c = znak()) x = 10 * x + c - '0';
    return x;
}

struct Uklad{
    int f[2][2];
};

Uklad wczytaj(){
    int c = znak();
    while(c != 'S' && c != 'R' && c != 'X') c = znak();
    if(c == 'X') return {{{INF, 0}, {0, 0}}};
    int n = liczba();
    if(c == 'S'){
        Uklad g = wczytaj();
        while(--n){
            Uklad u = wczytaj(), s = {{{INF, INF}, {INF, INF}}};
            for(int a = 0; a < 2; a++) for(int b = 0; b < 2; b++) for(int d = 0; d < 2; d++)
                s.f[a][d] = min(s.f[a][d], g.f[a][b] + b + u.f[b][d]);
            g = s;
        }
        return g;
    }
    Uklad h = {{{0, INF}, {INF, INF}}};
    while(n--){
        Uklad u = wczytaj(), s = {{{INF, INF}, {INF, INF}}};
        for(int p = 0; p < 2; p++) for(int q = 0; q < 2; q++)
            for(int a = 0; a < 2; a++) for(int b = 0; b < 2; b++)
                s.f[p | a][q | b] = min(s.f[p | a][q | b], h.f[p][q] + u.f[a][b] + a + b);
        h = s;
    }
    // czesc rozgaleziajaca musi miec gorne polaczenie w srodku albo na zewnatrz
    Uklad w = {{{INF, INF}, {INF, INF}}};
    for(int a = 0; a < 2; a++) for(int b = 0; b < 2; b++)
        for(int p = !a; p < 2; p++) for(int q = !b; q < 2; q++)
            w.f[a][b] = min(w.f[a][b], h.f[p][q]);
    return w;
}

void solve(){
    Uklad u = wczytaj();
    int wynik = INF;
    for(int a = 0; a < 2; a++) for(int b = 0; b < 2; b++) wynik = min(wynik, u.f[a][b] + a + b);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
