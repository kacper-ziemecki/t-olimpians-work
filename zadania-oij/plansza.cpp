// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Plansza (plansza) - VIII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Zwykły ruch kosztuje 0, ruch specjalny (o 2 pola, środek może być dziurawy) kosztuje 1 -
       to najkrótsza ścieżka w grafie z wagami 0/1.
    2. BFS warstwami: warstwa d to pola osiągalne przy d ruchach specjalnych. Najpierw
       rozlewamy warstwę zwykłymi ruchami, potem skoki z całej warstwy dają zalążki warstwy d + 1.
       Każde pole trafia do kolejki raz, a warstwy leżą w niej obok siebie.
    3. Z przykładu: start to wiersz Xs i kolumna Ys, koniec to wiersz Xk i kolumna Yk.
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

void solve(){
    int n, m;
    cin >> n >> m;
    int xs, ys, xk, yk;
    cin >> xs >> ys >> xk >> yk;
    vector<string> g(n);
    for(auto &w : g) cin >> w;
    vector<char> vis(n * m, 0);
    vector<int> kol(n * m);
    int start = (xs - 1) * m + (ys - 1), cel = (xk - 1) * m + (yk - 1);
    int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int head = 0, tail = 0;
    kol[tail++] = start;
    vis[start] = 1;
    for(int d = 0; head < tail; d++){
        int poczatek = head;
        // zwykłe ruchy (koszt 0): rozlewamy warstwę d
        while(head < tail){
            int u = kol[head++], r = u / m, c = u % m;
            if(u == cel){ cout << d << endl; return; }
            for(int k = 0; k < 4; k++){
                int nr = r + dr[k], nc = c + dc[k];
                if(nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] == '#') continue;
                int v = nr * m + nc;
                if(!vis[v]){ vis[v] = 1; kol[tail++] = v; }
            }
        }
        // ruchy specjalne (koszt 1) z całej warstwy d dają zalążki warstwy d + 1
        int koniec = tail;
        for(int i = poczatek; i < koniec; i++){
            int u = kol[i], r = u / m, c = u % m;
            for(int k = 0; k < 4; k++){
                int nr = r + 2 * dr[k], nc = c + 2 * dc[k];
                if(nr < 0 || nr >= n || nc < 0 || nc >= m || g[nr][nc] == '#') continue;
                int v = nr * m + nc;
                if(!vis[v]){ vis[v] = 1; kol[tail++] = v; }
            }
        }
    }
    cout << -1 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
