// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wazne sa tylko wspolrzedne koncow odcinkow i punktow A, B oraz ich sasiedzi o 1. Pozostale mozna skleic, bo nic sie tam nie zmienia.
// 2. Dostajemy siatke okolo 300 x 300, na ktorej zaznaczamy pola zajete przez odcinki (razem z koncami).
// 3. Stan to pole i kierunek ostatniego odcinka (poziomy lub pionowy). Ruch w tym samym kierunku kosztuje 0, w drugim 1.
// 4. Najkrotsza droge liczy BFS 0-1.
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

const int N = 320;
bool zaj[N][N];
int d[N][N][2];

void solve(){
    array<int, 4> p; // punkty A i B
    for(int &a : p) cin >> a;
    int n;
    cin >> n;
    vector<array<int, 4>> o(n);
    for(auto &t : o) for(int &a : t) cin >> a;
    // kompresja wspolrzednych
    vector<int> w[2];
    o.pb(p);
    for(auto &t : o) for(int i = 0; i < 4; i++)
        for(int e = -1; e <= 1; e++) w[i % 2].pb(t[i] + e);
    for(auto &v : w){
        sort(v.begin(), v.end());
        v.erase(unique(v.begin(), v.end()), v.end());
    }
    for(auto &t : o) for(int i = 0; i < 4; i++)
        t[i] = lower_bound(w[i % 2].begin(), w[i % 2].end(), t[i]) - w[i % 2].begin();
    p = o.back();
    o.pop_back();
    for(auto &t : o)
        for(int x = min(t[0], t[2]); x <= max(t[0], t[2]); x++)
            for(int y = min(t[1], t[3]); y <= max(t[1], t[3]); y++) zaj[x][y] = true;

    const int dx[] = {1, -1, 0, 0}, dy[] = {0, 0, 1, -1};
    memset(d, 63, sizeof d);
    const int INF = d[0][0][0];
    deque<array<int, 4>> q; // x, y, kierunek, odleglosc
    if(!zaj[p[0]][p[1]]) for(int k = 0; k < 2; k++){
        d[p[0]][p[1]][k] = 1; // pierwszy odcinek juz policzony
        q.pb({p[0], p[1], k, 1});
    }
    while(!q.empty()){
        auto [x, y, k, dist] = q.front();
        q.pop_front();
        if(d[x][y][k] < dist) continue;
        for(int i = 0; i < 4; i++){
            int nx = x + dx[i], ny = y + dy[i], nk = i / 2, nd = dist + (nk != k);
            if(nx < 0 || ny < 0 || nx >= (int)w[0].size() || ny >= (int)w[1].size()) continue;
            if(zaj[nx][ny] || d[nx][ny][nk] <= nd) continue;
            d[nx][ny][nk] = nd;
            if(nd == dist) q.push_front({nx, ny, nk, nd});
            else q.push_back({nx, ny, nk, nd});
        }
    }
    int wyn = min(d[p[2]][p[3]][0], d[p[2]][p[3]][1]);
    if(wyn >= INF) cout << "BRAK" << endl;
    else cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
