// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stan to pole paczki i strona, z ktorej stoi magazynier: 4 * n * m stanow. Liczymy tylko pchniecia, wiec BFS idzie po pchnieciach.
// 2. Magazynier moze przejsc z jednej strony paczki na druga, gdy oba pola sa polaczone bez pola paczki.
// 3. Tak jest dokladnie wtedy, gdy krawedzie z pola paczki do obu tych pol leza w tej samej dwuspojnej skladowej.
// 4. Dwuspojne skladowe liczymy raz algorytmem Tarjana, wiec calosc dziala w O(n * m).
// 5. Na poczatku zwyklym BFS sprawdzamy, do ktorych stron paczki magazynier dojdzie.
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

int n, m, czas, ile;
string s[105];
int pre[105][105], low[105][105], skl[105][105][4], d[105][105][4];
const int dx[] = {1, 0, -1, 0}, dy[] = {0, 1, 0, -1}; // kierunek k i k ^ 2 sa przeciwne
vector<array<int,3>> st; // krawedzie: pole i kierunek

bool wolne(int x, int y){
    return x >= 0 && y >= 0 && x < n && y < m && s[x][y] != 'S';
}

void dfs(int x, int y, int skad){
    pre[x][y] = low[x][y] = ++czas;
    for(int k = 0; k < 4; k++){
        int a = x + dx[k], b = y + dy[k];
        if(!wolne(a, b) || k == skad) continue;
        if(pre[a][b]){
            if(pre[a][b] < pre[x][y]) st.pb({x, y, k}); // krawedz w gore
            low[x][y] = min(low[x][y], pre[a][b]);
            continue;
        }
        st.pb({x, y, k});
        dfs(a, b, k ^ 2);
        low[x][y] = min(low[x][y], low[a][b]);
        if(low[a][b] >= pre[x][y]){ // zdejmujemy cala dwuspojna skladowa
            ile++;
            array<int,3> e;
            do{
                e = st.back();
                st.pop_back();
                skl[e[0]][e[1]][e[2]] = ile;
                skl[e[0] + dx[e[2]]][e[1] + dy[e[2]]][e[2] ^ 2] = ile;
            }while(e != array<int,3>{x, y, k});
        }
    }
}

void solve(){
    cin >> n >> m;
    int mx = 0, my = 0, px = 0, py = 0;
    for(int i = 0; i < n; i++){
        cin >> s[i];
        for(int j = 0; j < m; j++){
            if(s[i][j] == 'M') mx = i, my = j;
            if(s[i][j] == 'P') px = i, py = j;
        }
    }
    dfs(px, py, -1);

    // dokad dojdzie magazynier, gdy paczka stoi na poczatku
    vector<vector<bool>> odw(n, vector<bool>(m));
    queue<array<int,3>> q;
    q.push({mx, my, 0});
    odw[mx][my] = odw[px][py] = 1;
    while(!q.empty()){
        auto e = q.front();
        q.pop();
        for(int k = 0; k < 4; k++){
            int a = e[0] + dx[k], b = e[1] + dy[k];
            if(!wolne(a, b) || odw[a][b]) continue;
            odw[a][b] = 1;
            q.push({a, b, 0});
        }
    }
    // BFS po stanach (pole paczki, strona magazyniera)
    memset(d, -1, sizeof d);
    for(int k = 0; k < 4; k++){
        int a = px + dx[k], b = py + dy[k];
        if(wolne(a, b) && odw[a][b]){
            d[px][py][k] = 0;
            q.push({px, py, k});
        }
    }
    while(!q.empty()){
        auto e = q.front();
        q.pop();
        int x = e[0], y = e[1], k = e[2];
        if(s[x][y] == 'K'){
            cout << d[x][y][k] << endl;
            return;
        }
        for(int l = 0; l < 4; l++){
            if(!wolne(x + dx[l], y + dy[l]) || skl[x][y][l] != skl[x][y][k]) continue;
            int a = x - dx[l], b = y - dy[l]; // pchniecie ze strony l
            if(!wolne(a, b) || d[a][b][l] != -1) continue;
            d[a][b][l] = d[x][y][k] + 1;
            q.push({a, b, l});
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
