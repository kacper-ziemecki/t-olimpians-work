// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Domino Fibonacciego (fib) - XIX OIJ, II etap

    Obserwacje:
    1. Pole klocków S = F_0 + ... + F_{N-1}, więc W >= ceil(S / H). Jeśli najdłuższy klocek
       F_{N-1} > H, musi leżeć poziomo, więc także W >= F_{N-1}.
    2. Klocki układamy w "liniach" (kolumnach - pionowo, albo wierszach - poziomo) o długości C.
       Każdą liczbę od 0 do S da się złożyć z różnych klocków, biorąc zachłannie od największego
       (bo F_k <= 1 + F_0 + ... + F_{k-1}). Zatem 2 linie wystarczą, gdy 2C >= S:
       pierwszą wypełniamy zachłannie do pełna, reszta idzie do drugiej.
    3. 3 linie długości F_{N-1} zawsze wystarczą: {F_{N-1}}, {F_{N-2}, F_{N-3}}, {F_{N-4}, ..., F_0}
       (sumy: F_{N-1}, F_{N-1}, F_{N-2} - 1).
    4. Gdy F_{N-1} <= H: stawiamy klocki pionowo w W = ceil(S / H) kolumnach. Ponieważ
       S < 3 F_{N-1} <= 3H, to W <= 3, a ułożenie dają obs. 2 i 3.
    5. Gdy F_{N-1} > H: kładziemy klocki poziomo w wierszach. H = 1: W = S. H = 2: W = ceil(S / 2)
       (obs. 2). H >= 3: W = F_{N-1} (obs. 3). W każdym przypadku osiągamy ograniczenie z obs. 1.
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

typedef long long ll;

void solve(){
    int n;
    ll h;
    cin >> n >> h;
    vector<ll> F(n);
    ll S = 0;
    for(int i = 0; i < n; i++){
        F[i] = (i < 2 ? 1 : F[i - 1] + F[i - 2]);
        S += F[i];
    }

    bool pion = (F[n - 1] <= h); // czy klocki stoją pionowo (linie = kolumny)
    ll W, C;                     // szerokość ramki i długość jednej linii
    int linie;
    if(pion){ W = (S + h - 1) / h; linie = W; C = h; }                      // obs. 4
    else{ W = max(F[n - 1], (S + h - 1) / h); linie = min(h, 3LL); C = W; } // obs. 5

    // podział klocków (indeksów) na linie
    vector<vector<int>> grupa(linie);
    if(linie == 3){ // obs. 3
        grupa[0] = {n - 1};
        grupa[1] = {n - 2, n - 3};
        for(int i = n - 4; i >= 0; i--) grupa[2].pb(i);
    }
    else{ // obs. 2 (przy jednej linii wszystko mieści się w pierwszej)
        ll wolne = C;
        for(int i = n - 1; i >= 0; i--){
            if(F[i] <= wolne){ grupa[0].pb(i); wolne -= F[i]; }
            else grupa[1].pb(i);
        }
    }

    cout << W << endl;
    for(int j = 0; j < linie; j++){
        ll poz = 0; // klocki w linii j kładziemy jeden za drugim
        for(int i : grupa[j]){
            if(pion) cout << j << ' ' << poz << ' ' << j + 1 << ' ' << poz + F[i] << endl;
            else cout << poz << ' ' << j << ' ' << poz + F[i] << ' ' << j + 1 << endl;
            poz += F[i];
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
