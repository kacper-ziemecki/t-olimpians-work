// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wydarzenie (wydarzenie) - VIII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Relacja "usłyszał od" tworzy las, którego korzeniami są naoczni świadkowie (O_i = 0).
    2. Każdy przekazuje dokładnie to, co usłyszał, więc wersja kolegi to wersja korzenia
       jego drzewa. Liczba wersji = liczba różnych korzeni wśród K opowiadających.
    3. Korzenie liczymy iteracyjnie z zapamiętywaniem (ścieżki mogą mieć długość 10^6,
       więc bez rekurencji).
    Złożoność: O(N).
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
    vector<int> O(n + 1), korzen(n + 1, 0); // korzen[v] = 0 -> jeszcze nieznany
    for(int i = 1; i <= n; i++) cin >> O[i];
    vector<int> sciezka;
    for(int i = 1; i <= n; i++){
        if(korzen[i]) continue;
        int v = i;
        // idziemy w górę, aż trafimy na świadka lub wierzchołek o znanym korzeniu
        while(!korzen[v] && O[v] != 0){
            korzen[v] = -1; // w trakcie (zabezpieczenie przed cyklem)
            sciezka.pb(v);
            v = O[v];
        }
        int k = korzen[v] > 0 ? korzen[v] : v;
        korzen[v] = k;
        for(int u : sciezka) korzen[u] = k;
        sciezka.clear();
    }
    int K;
    cin >> K;
    vector<char> byl(n + 1, 0);
    int wynik = 0;
    for(int i = 0; i < K; i++){
        int x;
        cin >> x;
        if(!byl[korzen[x]]){ byl[korzen[x]] = 1; wynik++; }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
