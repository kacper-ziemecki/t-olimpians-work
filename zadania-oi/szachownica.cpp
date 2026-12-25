// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kostka zawsze przykrywa jedno pole biale i jedno czarne, wiec ulozenie kostek to skojarzenie w grafie dwudzielnym.
// 2. Pol jest najwyzej 49 * 49, a kazde ma do 4 sasiadow - wystarczy algorytm sciezek powiekszajacych (Kuhna).
// 3. Pokrycie istnieje <=> skojarzenie obejmuje wszystkie niewyciete pola, czyli ma (n^2 - 3) / 2 krawedzi.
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

int n, para[2500], odw[2500], czas = 0; // para = skojarzone biale pole, odw = kiedy odwiedzone
bool wyciete[2500];

vector<int> sasiedzi(int v){
    vector<int> s;
    if(v >= n) s.pb(v - n);
    if(v + n < n * n) s.pb(v + n);
    if(v % n) s.pb(v - 1);
    if(v % n < n - 1) s.pb(v + 1);
    return s;
}

// szuka sciezki powiekszajacej z czarnego pola v
bool dfs(int v){
    for(int u : sasiedzi(v)){
        if(wyciete[u] || odw[u] == czas) continue;
        odw[u] = czas;
        if(para[u] == -1 || dfs(para[u])){
            para[u] = v;
            return true;
        }
    }
    return false;
}

void solve(){
    cin >> n;
    for(int i = 0; i < 3; i++){
        int x;
        cin >> x;
        wyciete[x - 1] = true;
    }
    fill(para, para + n * n, -1);
    int ile = 0;
    for(int v = 0; v < n * n; v += 2) // n nieparzyste, wiec czarne pola maja parzyste numery
        if(!wyciete[v]){
            czas++;
            ile += dfs(v);
        }
    if(ile < (n * n - 3) / 2){
        cout << "NIE" << endl;
        return;
    }
    for(int u = 0; u < n * n; u++)
        if(para[u] != -1) cout << para[u] + 1 << ' ' << u + 1 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
