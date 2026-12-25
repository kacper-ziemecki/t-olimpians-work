// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Licza sie tylko domki, z ktorych da sie dojsc do gmachu. Znajdujemy je przeszukujac odwrocony graf od gmachu.
// 2. Liczba tras z domku to suma liczb tras z nastepnikow. Liczymy ja w kolejnosci topologicznej od gmachu: domek jest gotowy, gdy gotowe sa wszystkie jego nastepniki, z ktorych da sie dojsc do gmachu.
// 3. Domek, ktory nigdy nie bedzie gotowy, trafia na cykl i ma nieskonczenie wiele tras.
// 4. Liczby tras obcinamy do 36501, bo wieksze znacza "zawsze".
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

const int N = 1e6 + 5, LIM = 36501;
int glowa[N], nast[N], skad[N]; // odwrocone krawedzie na listach
int ile[N], d[N], q[N];         // liczba tras, niegotowe nastepniki, kolejka
bool osiag[N];

void solve(){
    int n, m;
    cin >> n >> m;
    for(int i = 1; i <= m; i++){
        int b;
        cin >> skad[i] >> b;
        nast[i] = glowa[b];
        glowa[b] = i;
    }
    int g = n + 1, k = 0;
    q[k++] = g;
    osiag[g] = 1;
    for(int i = 0; i < k; i++)
        for(int e = glowa[q[i]]; e; e = nast[e]){
            int v = skad[e];
            d[v]++;
            if(!osiag[v]) osiag[v] = 1, q[k++] = v;
        }
    k = 0;
    ile[g] = 1;
    if(!d[g]) q[k++] = g;
    for(int i = 0; i < k; i++)
        for(int e = glowa[q[i]]; e; e = nast[e]){
            int v = skad[e];
            ile[v] = min(LIM, ile[v] + ile[q[i]]);
            if(--d[v] == 0) q[k++] = v;
        }
    int naj = 0, licz = 0;
    for(int v = 1; v <= n; v++){
        if(osiag[v] && d[v]) ile[v] = LIM; // trasa przez cykl
        if(ile[v] > naj) naj = ile[v], licz = 0;
        licz += ile[v] == naj;
    }
    if(naj == LIM) cout << "zawsze" << endl;
    else cout << naj << endl;
    cout << licz << endl;
    for(int v = 1; v <= n; v++) if(ile[v] == naj) cout << v << (--licz ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
