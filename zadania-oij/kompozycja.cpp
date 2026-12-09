// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kompozycja (kom) - XIII OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Niech D będzie najczęstszym kolorem całej tapety. Jeśli fragment ma cnt_D = cnt_y = f >= 1
       (y != D), to rozszerzając go krok po kroku do całej tapety, różnica
       cnt_D - max(cnt innych) rośnie lub maleje o co najwyżej 1 i kończy się > 0 albo = 0,
       więc w pewnym momencie D remisuje z innym kolorem przy wartości >= f.
       Stąd wynik = max po y != D z max f takiego, że jakiś fragment ma cnt_D = cnt_y = f
       (inne kolory można pominąć). To samo rozumowanie pokazuje, że optimum zawsze ma D wśród
       kolorów dominujących.
    2. Dla ustalonego y patrzymy tylko na ciąg pozycji D i y: szukamy najdłuższego
       zbalansowanego (#D = #y) spójnego kawałka; f = długość / 2.
    3. Istotne są tylko D "dopasowane" do y: każde y bierze najbliższe wolne D z lewej
       (i osobno najbliższe wolne D z prawej). Niedopasowane D w obu procesach nie może leżeć
       w zbalansowanym kawałku (z obu jego stron przewaga D) - działa jak bariera.
       Dopasowania liczymy na blokach D między kolejnymi y (stos bloków), więc kolor y
       kosztuje O(k_y), a całość O(n).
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
    int n;
    cin >> n;
    vector<int> a(n + 1);
    vector<vector<int>> pos(n + 1);
    for(int i = 1; i <= n; i++){
        cin >> a[i];
        pos[a[i]].pb(i);
    }
    int D = 1;
    for(int c = 1; c <= n; c++) if(pos[c].size() > pos[D].size()) D = c;
    vector<int> pre(n + 1, 0); // pre[i] = liczba D na pozycjach 1..i
    for(int i = 1; i <= n; i++) pre[i] = pre[i - 1] + (a[i] == D);

    int wynik = 0;
    vector<int> first; // pierwsze wystąpienie salda (z przesunięciem), z "wersją" kawałka
    vector<int> ver;
    int curVer = 0;
    for(int y = 1; y <= n; y++){
        if(y == D || pos[y].empty()) continue;
        const vector<int> &p = pos[y];
        int k = p.size();
        // c[m] = liczba D w bloku m (m = 0..k): przed p[0], między p[m-1] i p[m], za p[k-1]
        vector<int> c(k + 1), L(k + 1, 0), R(k + 1, 0);
        c[0] = pre[p[0]];
        for(int m = 1; m < k; m++) c[m] = pre[p[m]] - pre[p[m - 1]];
        c[k] = pre[n] - pre[p[k - 1]];
        // proces lewy: y nr j bierze najbliższe wolne D z lewej (z bloków 0..j)
        vector<pair<int,int>> st; // (blok, wolne)
        for(int j = 0; j < k; j++){
            st.pb({j, c[j]});
            while(!st.empty() && st.back().second == 0) st.pop_back();
            if(!st.empty()){ st.back().second--; L[st.back().first]++; }
        }
        // proces prawy: y nr j bierze najbliższe wolne D z prawej (z bloków j+1..k)
        st.clear();
        for(int j = k - 1; j >= 0; j--){
            st.pb({j + 1, c[j + 1]});
            while(!st.empty() && st.back().second == 0) st.pop_back();
            if(!st.empty()){ st.back().second--; R[st.back().first]++; }
        }
        // ciąg: +1 = D, -1 = y, 0 = bariera (niedopasowane D)
        vector<int> seq;
        for(int m = 0; m <= k; m++){
            if(R[m] + L[m] >= c[m]) seq.insert(seq.end(), c[m], 1);
            else{
                seq.insert(seq.end(), R[m], 1);
                seq.pb(0);
                seq.insert(seq.end(), L[m], 1);
            }
            if(m < k) seq.pb(-1);
        }
        // najdłuższy kawałek bez barier o sumie 0
        int S = seq.size(), off = S;
        if((int)first.size() < 2 * S + 1){ first.assign(2 * S + 1, 0); ver.assign(2 * S + 1, 0); }
        curVer++;
        int bal = 0;
        ver[off] = curVer; first[off] = 0;
        for(int i = 0; i < S; i++){
            if(seq[i] == 0){ // bariera - zaczynamy nowy kawałek
                curVer++;
                bal = 0;
                ver[off] = curVer; first[off] = i + 1;
                continue;
            }
            bal += seq[i];
            int id = bal + off;
            if(ver[id] != curVer){ ver[id] = curVer; first[id] = i + 1; }
            else wynik = max(wynik, (i + 1 - first[id]) / 2);
        }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
