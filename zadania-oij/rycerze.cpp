// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Rycerze (rycerze) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Wyniki tworzą drzewo ukorzenione w zwycięzcy (a pokonał b => a jest ojcem b). Nasz rycerz s wygrywa
       z o wtedy i tylko wtedy, gdy s jest przodkiem o; w pozostałych przypadkach wygrywa pierwszy generał.
    2. Szukamy maksymalnego skojarzenia przeciwników z wolnymi rycerzami-przodkami. Zachłannie od liści
       (post-order): wolny rycerz v zabiera dowolnego nieskojarzonego przeciwnika ze swojego poddrzewa.
       Wyżej położony przodek może pobić wszystko, co niższy, więc kojarzenie jak najniżej jest optymalne.
       Wtedy wynik nie zależy też od kolejności wystawiania przeciwnika.
    3. Nieskojarzonych przeciwników z poddrzewa trzymamy na wspólnym stosie (fragment powyżej znacznika
       z wejścia do v). Resztę armii uzupełniamy dowolnymi wolnymi rycerzami.
    Złożoność: O(n).
*/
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

void solve(){
    int n, m;
    cin >> n >> m;
    vector<vector<int>> dzieci(n + 1);
    vector<bool> maOjca(n + 1, false), wrog(n + 1, false), uzyty(n + 1, false);
    for(int i = 0; i < n - 1; i++){
        int a, b;
        cin >> a >> b;
        dzieci[a].pb(b);
        maOjca[b] = true;
    }
    vector<int> armia(m);
    for(auto &x : armia){ cin >> x; wrog[x] = true; }
    int korzen = 1;
    while(maOjca[korzen]) korzen++;
    vector<int> para(n + 1, 0), znacznik(n + 1), wolni, idx(n + 1, 0), st = {korzen};
    znacznik[korzen] = 0;
    int k = 0;
    while(!st.empty()){ // iteracyjny post-order
        int v = st.back();
        if(idx[v] < (int)dzieci[v].size()){
            int u = dzieci[v][idx[v]++];
            znacznik[u] = wolni.size();
            st.pb(u);
            continue;
        }
        st.pop_back();
        if(wrog[v]) wolni.pb(v);                         // nieskojarzony przeciwnik
        else if((int)wolni.size() > znacznik[v]){         // przeciwnik z poddrzewa v
            para[wolni.back()] = v; wolni.pop_back();
            uzyty[v] = true; k++;
        }
    }
    vector<int> zapas; // pozostali dostępni rycerze
    for(int v = n; v >= 1 && (int)zapas.size() < m - k; v--)
        if(!wrog[v] && !uzyty[v]) zapas.pb(v);
    cout << k << endl;
    int z = 0;
    for(int i = 0; i < m; i++){
        int o = armia[i];
        cout << (para[o] ? para[o] : zapas[z++]) << (i + 1 < m ? ' ' : '\n');
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
