// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ukorzeniamy drzewo w miejscu ladowania v. Na pole u jako pierwsza wchodzi mrowka z jego poddrzewa o najmniejszej parze (glebokosc, numer). Nazwijmy ja najlepsza w u.
// 2. Wchodzi tam po czasie T = jej glebokosc - glebokosc u i od tej chwili blokuje cale poddrzewo.
// 3. Mrowka idzie, dopoki ktores pole nad nia nie zostanie zajete, wiec robi tyle krokow, ile wynosi najmniejsze T na jej drodze.
// 4. Jesli przegrala tylko numerem, to ostatniego kroku nie robi.
// 5. Kazde pole przechodzi tylko najlepsza w nim mrowka, wiec jedno ladowanie kosztuje O(n).
// 6. Po zmianie korzenia ojcowie zmieniaja sie tylko na sciezce od v do starego korzenia, wiec wystarczy raz ponumerowac pola w kolejnosci BFS.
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

const int N = 5005, INF = 1e9;
vector<int> g[N];
int nr[N], org[N];  // numer pola w kolejnosci BFS i odwrotnie
int oj0[N], oj[N];  // ojciec przy korzeniu 0 i przy korzeniu v
int gl[N], T[N], q[N];
int naj[N];         // najlepsza mrowka w poddrzewie: glebokosc * 1024 + numer
bool na[N];         // czy pole lezy na sciezce od v do korzenia 0

void solve(){
    int n, k, l;
    cin >> n;
    for(int i = 1; i < n; i++){
        int a, b;
        cin >> a >> b;
        g[a].pb(b);
        g[b].pb(a);
    }
    // numeracja BFS: ojciec ma zawsze mniejszy numer
    int ile_pol = 1;
    org[0] = 1;
    oj0[0] = -1;
    for(int i = 0; i < ile_pol; i++)
        for(int u : g[org[i]]) if(i == 0 || u != org[oj0[i]]){
            nr[u] = ile_pol;
            org[ile_pol] = u;
            oj0[ile_pol++] = i;
        }
    cin >> k;
    vector<int> poz(k), ile(k), dr;
    for(int &x : poz){
        cin >> x;
        x = nr[x];
    }
    cin >> l;
    while(l--){
        int v;
        cin >> v;
        v = nr[v];
        // mrowka stojaca na v zjada od razu i nikt sie nie rusza
        int jest = find(poz.begin(), poz.end(), v) - poz.begin();
        if(jest < k){
            ile[jest]++;
            continue;
        }
        // odwracamy sciezke od v do starego korzenia, reszta bez zmian
        int cnt = 0;
        for(int u = v, po = -1; u != -1; po = u, u = oj0[u]){
            oj[u] = po;
            gl[u] = cnt;
            na[u] = 1;
            q[cnt++] = u;
        }
        for(int u = 0; u < n; u++){
            naj[u] = INF;
            if(na[u]){
                na[u] = 0;
                continue;
            }
            oj[u] = oj0[u];
            gl[u] = gl[oj[u]] + 1;
            q[cnt++] = u;
        }
        for(int i = 0; i < k; i++) naj[poz[i]] = gl[poz[i]] * 1024 + i;
        for(int i = n - 1; i > 0; i--) naj[oj[q[i]]] = min(naj[oj[q[i]]], naj[q[i]]);
        // T[u] - kiedy zostanie zajete u lub cos nad nim
        for(int i = 0; i < n; i++){
            int u = q[i];
            T[u] = naj[u] / 1024 - gl[u];
            if(i) T[u] = min(T[u], T[oj[u]]);
        }
        for(int i = 0; i < k; i++){
            int moja = gl[poz[i]], ja = moja * 1024 + i;
            dr.assign(1, poz[i]); // pola, na ktorych mrowka jest najlepsza
            while(dr.back() != v && naj[oj[dr.back()]] == ja) dr.pb(oj[dr.back()]);
            if(dr.back() == v){
                ile[i]++;
                poz[i] = v;
                continue;
            }
            int u = oj[dr.back()], kroki = T[u];
            if(naj[u] / 1024 == moja) kroki = min(kroki, moja - gl[u] - 1);
            poz[i] = dr[kroki];
        }
    }
    for(int i = 0; i < k; i++) cout << org[poz[i]] << ' ' << ile[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
