// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ania wygrywa, gdy potrafi odwiedzac zielone pola w nieskonczonosc, bo wtedy kazde powtorzenie zamyka cykl z zielonym polem.
// 2. Zbior pol, z ktorych Ania wymusi dojscie do zbioru Z, liczymy od konca: pole Ani wystarczy, ze ma jeden dobry nastepnik, a pole Bolka musi miec wszystkie dobre.
// 3. Zielone pole jest dobre tylko wtedy, gdy Ania wymusi z niego powrot do dobrego zielonego pola. Zle zielone pola usuwamy i liczymy od nowa.
// 4. Zielonych pol jest najwyzej 100, wiec powtorek jest najwyzej 100.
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

const int N = 3005;
int a, b;
vector<int> g[N], odw[N]; // nastepniki i poprzedniki
int ile[N];               // ile dobrych nastepnikow ma pole
bool dobre[N];

// czy Ania wymusi z pola v przejscie na dobre pole
bool wymusi(int v){
    return v <= a ? ile[v] > 0 : ile[v] == (int)g[v].size();
}

void solve(){
    cin >> a >> b;
    int n = a + b;
    vector<int> ziel;
    for(int i = 1; i <= n; i++){
        int z, k;
        cin >> z >> k;
        if(z) ziel.pb(i);
        g[i].resize(k);
        for(int &u : g[i]){
            cin >> u;
            odw[u].pb(i);
        }
    }
    while(1){
        fill(ile, ile + n + 1, 0);
        fill(dobre, dobre + n + 1, false);
        vector<int> q = ziel;
        for(int v : ziel) dobre[v] = true;
        for(int i = 0; i < (int)q.size(); i++)
            for(int u : odw[q[i]]){
                ile[u]++;
                if(!dobre[u] && wymusi(u)){
                    dobre[u] = true;
                    q.pb(u);
                }
            }
        // zostaja zielone pola, z ktorych da sie wrocic
        vector<int> nowe;
        for(int v : ziel) if(wymusi(v)) nowe.pb(v);
        if(nowe.size() == ziel.size()) break;
        ziel = nowe;
    }
    cout << count(dobre + 1, dobre + n + 1, true) << endl;
    for(int i = 1; i <= n; i++) if(dobre[i]) cout << i << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
