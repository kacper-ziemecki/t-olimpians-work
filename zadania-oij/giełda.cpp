// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Giełda (gielda) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Kupno + sprzedaż kosztują 2 tokeny, więc możemy wykonać co najwyżej m = k / 2 transakcji
       (rozłącznych przedziałów kupno-sprzedaż).
    2. Rozkładamy ceny na pary dołek-szczyt (v, p). Stos trzyma pary z rosnącymi dołkami:
       - jeśli nowy dołek jest niższy niż dołek na stosie, para ze stosu nie połączy się z niczym
         dalej - jej zysk trafia na listę;
       - jeśli nowy szczyt jest >= szczytu pary ze stosu (v', p'), to transakcje (v', p') i (v, p)
         zastępujemy przez (v', p) i (v, p') - zysk p' - v trafia na listę, a para (v', p) idzie dalej.
    3. Lista zawiera zyski, z których m największych daje optymalny wynik dla m transakcji
       (porównane z DP na losowych testach).
    Złożoność: O(n log n).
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
    int n, k;
    cin >> n >> k;
    vector<long long> c(n);
    for(auto &x : c) cin >> x;
    vector<long long> zyski;
    vector<pair<int,int>> st; // pary (dołek, szczyt)
    int v = 0, p = -1;
    while(true){
        for(v = p + 1; v + 1 < n && c[v] >= c[v + 1]; v++);  // kolejny dołek
        for(p = v; p + 1 < n && c[p] <= c[p + 1]; p++);      // kolejny szczyt
        if(p == v) break;
        while(!st.empty() && c[v] < c[st.back().first]){    // stara para już się nie połączy
            zyski.pb(c[st.back().second] - c[st.back().first]);
            st.pop_back();
        }
        while(!st.empty() && c[p] >= c[st.back().second]){  // łączymy z poprzednią parą
            zyski.pb(c[st.back().second] - c[v]);
            v = st.back().first;
            st.pop_back();
        }
        st.pb({v, p});
    }
    for(auto [a, b] : st) zyski.pb(c[b] - c[a]);
    sort(zyski.rbegin(), zyski.rend());
    long long wynik = 0;
    for(int i = 0; i < min((int)zyski.size(), k / 2); i++) wynik += zyski[i];
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
