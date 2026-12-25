// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Algorytm Prima: w kazdym kroku dokladamy najtansza krawedz wychodzaca z drzewa S. Kandydatow trzymamy w kopcu parujacym (przegrany staje sie dzieckiem zwyciezcy).
// 2. Porownywac pytaniem "niezalezne" mozna tylko krawedzie rozlaczne. Korzenie, ktorych nie da sie juz porownac, sa parami przeciete. Dla krawedzi wychodzacych z S trojkat jest niemozliwy, wiec to gwiazda: wystarczy jedno pytanie "gwiazda" na krok, razem najwyzej n-1.
// 3. Krawedzie wewnetrzne (oba konce w S) usuwamy leniwie, gdy wyplyna na wierzch kopca.
// 4. Duzy pek krawedzi o wspolnym koncu "zjadany" przez mala krawedz zwijamy dodatkowym pytaniem gwiazda, ale tylko gdy wczesniejsze kroki zostawily zapas pytan.
#include<bits/stdc++.h>
#include "redlib.h"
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

const int T = 4;
int n, m;
vector<int> ea, eb;
bool has(int e, int v){ return ea[e] == v || eb[e] == v; }
bool disj(int a, int b){ return !has(b, ea[a]) && !has(b, eb[a]); }

void solve(){
    n = DajN();
    auto E = DajDrogi();
    m = E.size();
    ea.resize(m); eb.resize(m);
    vector<vector<int>> adj(n), ch(m);
    for(int i = 0; i < m; i++){
        ea[i] = E[i].first; eb[i] = E[i].second;
        adj[ea[i]].pb(i); adj[eb[i]].pb(i);
    }
    vector<char> inS(n, 0);
    inS[0] = 1;
    vector<int> R = adj[0], res, st, A, K;
    int Q = 0; // zuzyte pytania gwiazda
    for(int step = 0; step < n - 1; step++){
        // 1) usuwamy wewnetrzne korzenie, wyciagajac ich dzieci
        st.swap(R); R.clear();
        while(!st.empty()){
            int e = st.back(); st.pop_back();
            if(inS[ea[e]] && inS[eb[e]]){
                for(int c : ch[e]) st.pb(c);
                vector<int>().swap(ch[e]);
            }else R.pb(e);
        }
        // 2) pierwszy przebieg: sasiednie pary rozlacznych korzeni
        A.clear();
        for(int i = 0; i < (int)R.size(); i++){
            if(i + 1 < (int)R.size() && disj(R[i], R[i + 1])){
                int a = R[i], b = R[i + 1];
                if(Niezalezne(a, b) == -1){ ch[a].pb(b); A.pb(a); }
                else{ ch[b].pb(a); A.pb(b); }
                i++;
            }else A.pb(R[i]);
        }
        // 3) drugi przebieg od prawej: K to gwiazda o srodku cen
        K.clear();
        int cen = -1;
        for(int idx = (int)A.size() - 1; idx >= 0; idx--){
            int e = A[idx];
            bool alive = true;
            if(cen < 0 || !has(e, cen)){
                int j = (int)K.size() - 1, wins = 0;
                while(j >= 0){
                    int k = K[j];
                    if(disj(e, k)){
                        if(wins >= T && K.size() >= 2 && step - Q > 0){
                            // zwijamy pek jednym pytaniem gwiazda
                            Q++;
                            int w = Gwiazda(K);
                            for(int x : K) if(x != w) ch[w].pb(x);
                            K.assign(1, w); cen = -1; j = 0;
                            continue;
                        }
                        if(Niezalezne(e, k) == -1){ ch[e].pb(k); K[j] = K.back(); K.pop_back(); wins++; }
                        else{ ch[k].pb(e); alive = false; break; }
                    }
                    j--;
                }
            }
            if(alive){
                K.pb(e);
                if(K.size() == 1) cen = -1;
                else if(K.size() == 2) cen = has(K[1], ea[K[0]]) ? ea[K[0]] : eb[K[0]];
            }
        }
        // 4) najtansza krawedz wychodzaca
        int w = K[0];
        if(K.size() > 1){
            Q++;
            w = Gwiazda(K);
            for(int x : K) if(x != w) ch[w].pb(x);
        }
        res.pb(w);
        int x = inS[ea[w]] ? eb[w] : ea[w];
        inS[x] = 1;
        R.swap(ch[w]);
        vector<int>().swap(ch[w]);
        for(int f : adj[x]) if(!(inS[ea[f]] && inS[eb[f]])) R.pb(f);
    }
    Wynik(res);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
