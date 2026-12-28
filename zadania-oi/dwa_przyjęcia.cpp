// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech x[i] = 1, gdy osoba i idzie na pierwsze przyjecie. Chcemy, zeby kazdy mial parzyscie wielu znajomych na swoim przyjeciu.
// 2. Dla osoby o parzystej liczbie znajomych: suma x po znajomych musi byc parzysta (na obu przyjeciach wychodzi ten sam warunek).
// 3. Dla osoby o nieparzystej liczbie znajomych: suma x po znajomych plus x[i] musi byc nieparzysta.
// 4. To uklad rownan modulo 2. Taki uklad zawsze ma rozwiazanie (twierdzenie Gallaia), wiec wszyscy moga byc zadowoleni. Rozwiazujemy go eliminacja Gaussa na bitsetach.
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
    vector<bitset<201>> r(n); // wiersz: wspolczynniki 0..n-1, na pozycji 200 prawa strona
    for(int i = 0; i < n; i++){
        int l;
        cin >> l;
        if(l % 2) r[i][i] = r[i][200] = 1;
        while(l--){
            int j;
            cin >> j;
            r[i][j - 1] = 1;
        }
    }
    vector<int> wyn;
    int w = 0; // pierwszy wolny wiersz
    for(int k = 0; k < n; k++){
        int i = w;
        while(i < n && !r[i][k]) i++;
        if(i == n) continue; // zmienna dowolna, bierzemy 0
        swap(r[i], r[w]);
        for(int j = 0; j < n; j++) if(j != w && r[j][k]) r[j] ^= r[w];
        w++;
    }
    for(int i = 0; i < w; i++) if(r[i][200]) wyn.pb(r[i]._Find_first() + 1);
    cout << wyn.size() << endl;
    for(int i = 0; i < (int)wyn.size(); i++) cout << (i ? " " : "") << wyn[i];
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
