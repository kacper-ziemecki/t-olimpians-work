// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szachownica (szachownica) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Pole (r, c) (numerowane od 0) ma numer r n + c + 1, więc suma to n * suma(r) + suma(c) + k,
       gdzie wiersze i kolumny to dowolne k-elementowe podzbiory {0..n-1} (łączymy je w dowolne pary).
    2. Sumy k-elementowych podzbiorów {0..n-1} tworzą przedział kolejnych liczb długości W + 1,
       gdzie W = k (n - k). Liczymy różne wartości n R + C dla R, C z [0, W].
    3. Jeśli W < n, wszystkie wartości są różne: (W + 1)^2. W przeciwnym razie przedziały
       [nR, nR + W] zachodzą na siebie i pokrywają [0, nW + W]: wynik (n + 1) W + 1.
    Złożoność: O(t).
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

const long long MOD = 1e9 + 7;

void solve(){
    int t;
    cin >> t;
    while(t--){
        long long k, n;
        cin >> k >> n;
        long long W = k * (n - k); // <= 2.5 * 10^17
        long long wynik;
        if(W < n) wynik = (W + 1) % MOD * ((W + 1) % MOD) % MOD;
        else wynik = ((n + 1) % MOD * (W % MOD) + 1) % MOD;
        cout << wynik << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
