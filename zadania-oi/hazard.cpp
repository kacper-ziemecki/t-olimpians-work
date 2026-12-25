// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. To graf skierowany: z i prowadza krawedzie do elementow S_i, kazda wolno przejsc raz, a maszyna staje
//    w wierzcholku bez nieuzytych krawedzi. Porazka = przejscie wszystkich krawedzi z koncem w n.
// 2. Jesli dowolny spacer az do zatrzymania nie jest porazka, to jest gotowa odpowiedzia.
// 3. Jesli jest porazka, to istnieje droga Eulera z 1 do n, wiec kazdy spacer konczy sie w n, a nieuzyte
//    krawedzie tworza cykle omijajace n (z n wszystkie sa juz zuzyte).
// 4. Wystarczy wiec znalezc cykl omijajacy n i usunac jego krawedzie: spacer po reszcie skonczy sie w n,
//    a cykl zostanie nieuzyty. Gdy takiego cyklu nie ma, odpowiedz to NIE.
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

int n, m;
vector<int> s[1005];
int kolor[1005];            // 0 - nowy, 1 - na stosie DFS, 2 - skonczony
vector<int> stos;

// szuka cyklu omijajacego n i usuwa jego krawedzie
bool cykl(int u){
    kolor[u] = 1;
    stos.pb(u);
    for(int v : s[u]){
        if(v == n || kolor[v] == 2) continue;
        if(kolor[v] == 1){
            int dokad = v;
            while(true){        // cofamy sie po stosie od u do v
                int x = stos.back();
                stos.pop_back();
                s[x].erase(find(s[x].begin(), s[x].end(), dokad));
                dokad = x;
                if(x == v) return true;
            }
        }
        if(cykl(v)) return true;
    }
    kolor[u] = 2;
    stos.pop_back();
    return false;
}

// spacer z 1 az do zatrzymania
vector<int> spacer(){
    vector<int> poz(n + 1), t;
    int u = 1;
    while(poz[u] < (int)s[u].size()){
        u = s[u][poz[u]++];
        t.pb(u);
    }
    return t;
}

void solve(){
    cin >> n;
    for(int i = 1; i <= n; i++){
        int k;
        cin >> k;
        m += k;
        s[i].resize(k);
        for(int &x : s[i]) cin >> x;
    }

    auto t = spacer();
    int koniec = t.empty() ? 1 : t.back();
    if(koniec == n && (int)t.size() == m){      // porazka maszyny
        bool jest = false;
        for(int i = 1; i < n && !jest; i++)
            if(!kolor[i]) jest = cykl(i);
        if(!jest){
            cout << "NIE" << endl;
            return;
        }
        t = spacer();
    }
    for(int x : t) cout << x << ' ';
    cout << 0 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
