// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazda ulica jest na trasie raz, wiec sekwencja mowi po prostu, ktora ulica idzie zaraz po ktorej. Kazda ulica ma najwyzej jedna wymuszona nastepna i jedna poprzednia. Sprzecznosc to NIE.
// 2. Wymuszone ulice tworza lancuchy. Zamkniety lancuch (cykl) tez oznacza NIE.
// 3. Kazdy lancuch zastepujemy jedna krawedzia od jego poczatku do konca. Szukamy wtedy zwyklego cyklu Eulera od skrzyzowania 1.
// 4. Cykl Eulera istnieje, gdy do kazdego skrzyzowania tyle samo lancuchow wchodzi, ile wychodzi, i przejscie od skrzyzowania 1 zuzyje wszystkie.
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

const int M = 200005;
pair<int, int> e[M];
int nast[M], pop_[M], bil[M];
vector<int> g[50005]; // lancuchy (numery pierwszych ulic) wychodzace ze skrzyzowania

void solve(){
    int n, m, t;
    cin >> n >> m;
    for(int i = 0; i < m; i++){
        cin >> e[i].first >> e[i].second;
        bil[e[i].first]++;
        bil[e[i].second]--;
    }
    sort(e, e + m);
    fill(nast, nast + m, -1);
    fill(pop_, pop_ + m, -1);
    bool ok = 1;
    for(int v = 1; v <= n; v++) ok &= !bil[v];
    cin >> t;
    while(t--){
        int k, a, b, w = -1; // w - poprzednia ulica w sekwencji
        cin >> k >> a;
        for(int i = 1; i < k; i++, a = b){
            cin >> b;
            int j = lower_bound(e, e + m, make_pair(a, b)) - e;
            if(j == m || e[j] != make_pair(a, b)){
                ok = 0;
                w = -1;
                continue;
            }
            if(w >= 0){
                if((nast[w] >= 0 && nast[w] != j) || (pop_[j] >= 0 && pop_[j] != w)) ok = 0;
                nast[w] = j;
                pop_[j] = w;
            }
            w = j;
        }
    }
    if(!ok){
        cout << "NIE" << endl;
        return;
    }
    vector<int> kon(m); // koniec lancucha
    for(int i = 0; i < m; i++) if(pop_[i] < 0){
        g[e[i].first].pb(i);
        int j = i;
        while(nast[j] >= 0) j = nast[j];
        kon[i] = e[j].second;
    }
    // cykl Eulera na lancuchach
    vector<pair<int, int>> st = {{1, -1}}; // (skrzyzowanie, lancuch, ktorym przyszlismy)
    vector<int> trasa;
    while(!st.empty()){
        auto [v, l] = st.back();
        if(g[v].empty()){
            if(l >= 0) trasa.pb(l);
            st.pop_back();
        }
        else{
            int i = g[v].back();
            g[v].pop_back();
            st.pb({kon[i], i});
        }
    }
    reverse(trasa.begin(), trasa.end());
    vector<int> wyn = {1};
    for(int l : trasa) for(int j = l; j >= 0; j = nast[j]) wyn.pb(e[j].second);
    if((int)wyn.size() != m + 1){ // cos niedostepne albo zamkniety lancuch
        cout << "NIE" << endl;
        return;
    }
    cout << "TAK" << endl;
    for(int v : wyn) cout << v << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
