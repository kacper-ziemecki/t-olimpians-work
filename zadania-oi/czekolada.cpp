// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przelamanie wzdluz linii pionowej trzeba wykonac w kazdym kawalku osobno, czyli tyle razy, ile bylo juz ciec poziomych plus 1 (i odwrotnie).
// 2. Drozsze linie oplaca sie lamac wczesniej, gdy kawalkow jest malo. Zamiana dwoch sasiednich ciec na kolejnosc malejaca nigdy nie pogarsza wyniku.
// 3. Wystarczy wiec posortowac wszystkie linie malejaco po koszcie.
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
    int m, n;
    cin >> m >> n;
    vector<pair<int,int>> l; // (koszt, kierunek)
    for(int i = 0; i < m + n - 2; i++){
        int x;
        cin >> x;
        l.pb({x, i < m - 1 ? 0 : 1});
    }
    sort(l.rbegin(), l.rend());
    long long wynik = 0, ile[2] = {1, 1}; // ile[k] - na ile czesci podzielily ciecia kierunku k
    for(auto [x, k] : l){
        wynik += x * ile[!k];
        ile[k]++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
