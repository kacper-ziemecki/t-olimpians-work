// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdy pociag przejezdza przez wspolny odcinek graniczny u-v, najwyzej jeden dziennie.
// 2. Po stronie wschodniej pociagi da sie tak ustawic, ze j-ty z kolei (wedlug odleglosci d, razem z odcinkiem u-v) konczy odcinek w dniu t_j = max(t_{j-1} + 1, d_j).
// 3. Za odcinkiem pociagi jada w odstepach co najmniej jednego dnia, wiec juz sobie nie przeszkadzaja.
// 4. Wybieramy p najblizszych przejsc zachodnich i przydzielamy je odwrotnie: pierwszy pociag jedzie najdalej. Wynik to maksimum z t_j + e.
// 5. Odcinek u-v znajdujemy liczac w poddrzewach (korzen w 1) przejscia wschodnie i zachodnie: pod v musza byc wszystkie zachodnie i zadne wschodnie.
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

int czytaj(){
    int x;
    cin >> x;
    return x;
}

const int N = 1e6 + 5;
int n, w, z, a[N], b[N], pocz[N], sas[2 * N]; // sasiedzi v to sas[pocz[v]..pocz[v+1]-1]
int kol[N], oj[N], odl[N], wsch[N], zach[N];

// kolejnosc BFS od r, razem z ojcami i odleglosciami
void bfs(int r){
    int k = 0;
    kol[k++] = r;
    oj[r] = odl[r] = 0;
    for(int i = 0; i < n; i++){
        int v = kol[i];
        for(int j = pocz[v]; j < pocz[v + 1]; j++) if(sas[j] != oj[v]){
            oj[sas[j]] = v;
            odl[sas[j]] = odl[v] + 1;
            kol[k++] = sas[j];
        }
    }
}

void solve(){
    n = czytaj(), w = czytaj(), z = czytaj();
    for(int i = 1; i < n; i++){
        a[i] = czytaj(), b[i] = czytaj();
        pocz[a[i]]++;
        pocz[b[i]]++;
    }
    for(int i = 1; i <= n + 1; i++) pocz[i] += pocz[i - 1];
    for(int i = 1; i < n; i++){
        sas[--pocz[a[i]]] = b[i];
        sas[--pocz[b[i]]] = a[i];
    }
    bfs(1);
    int u = 0;
    for(int i = n - 1; i > 0; i--){
        int v = kol[i];
        wsch[v] += v <= w;
        zach[v] += v > n - z;
        if(!wsch[v] && zach[v] == z) u = oj[v]; // odcinek u-v rozdziela granice
        wsch[oj[v]] += wsch[v];
        zach[oj[v]] += zach[v];
    }
    bfs(u);
    int p = czytaj(), t = 0, wyn = 0;
    vector<int> d(p), e;
    for(int &x : d) x = odl[czytaj()] + 1;
    for(int v = n - z + 1; v <= n; v++) e.pb(odl[v] - 1);
    sort(d.begin(), d.end());
    sort(e.begin(), e.end());
    for(int j = 0; j < p; j++){
        t = max(t + 1, d[j]);
        wyn = max(wyn, t + e[p - 1 - j]);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
