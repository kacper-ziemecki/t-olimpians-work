// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Urzędnicy (urz) - V OIG, etap I

    Obserwacje:
    1. Urzędnicy dzielą się na donosicieli, straconych i pozostałych; każdy donosiciel
       wskazuje innego (straconego) urzędnika ze swojego poddrzewa. Szukamy największego
       skojarzenia par przodek-potomek.
    2. Z twierdzenia Halla: zbiór donosicieli jest poprawny, gdy w każdym poddrzewie
       o korzeniu-donosicielu donosicieli jest co najwyżej połowa.
    3. Zachłannie od liści: wolni(v) = suma wolnych w poddrzewach synów. Jeśli jest
       ktoś wolny, v donosi na niego (wolnych ubywa 1), w przeciwnym razie v sam jest wolny.
       Zachłanność jest optymalna - pominięcie donosu na dole zwalnia osoby, ale każdy
       przodek może dodać tylko jeden donos.
    4. Przełożony ma mniejszy numer, więc wystarczy przejść numery od n do 1.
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
    vector<int> par(n + 1, 0), wolni(n + 1, 0);
    for(int i = 2; i <= n; i++) cin >> par[i];
    int wynik = 0;
    for(int v = n; v >= 1; v--){
        if(wolni[v] > 0){ wolni[v]--; wynik++; } // v donosi na kogoś wolnego z poddrzewa
        else wolni[v] = 1;                         // v sam zostaje wolny
        if(v > 1) wolni[par[v]] += wolni[v];
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
