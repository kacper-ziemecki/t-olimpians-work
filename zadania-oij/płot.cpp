// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Płot (plo) - XII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Wybieramy podciąg, w którym wysokości na przemian ściśle rosną i maleją; maksymalizujemy sumę.
    2. U[i] - najlepsza suma podciągu kończącego się na i, po którym musi nastąpić spadek
       (ostatni krok był wzrostem albo i jest jedyny); D[i] - analogicznie z następnym wzrostem:
       U[i] = a[i] + max(0, max D[j] dla j < i, a[j] < a[i]),
       D[i] = a[i] + max(0, max U[j] dla j < i, a[j] > a[i]).
    3. Maksima po wartościach trzymamy w dwóch drzewach Fenwicka (prefiks i sufiks wartości).
       Sumy do 2 * 10^11 - long long.
    Złożoność: O(n log A), A = 10^6.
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

const int A = 1000001;
long long fenD[A + 1], fenU[A + 1]; // fenD - prefiksowe maksimum D; fenU - prefiksowe maksimum U po odwróconych wartościach

void upd(long long *f, int i, long long v){ for(; i <= A; i += i & -i) f[i] = max(f[i], v); }
long long qry(long long *f, int i){ long long r = 0; for(; i > 0; i -= i & -i) r = max(r, f[i]); return r; }

void solve(){
    int n;
    cin >> n;
    long long wynik = 0;
    for(int i = 0; i < n; i++){
        int a;
        cin >> a;
        long long U = a + qry(fenD, a - 1);       // poprzedni element mniejszy
        long long D = a + qry(fenU, A - a - 1);   // poprzedni element większy (wartości odwrócone: A - a)
        upd(fenD, a, D);
        upd(fenU, A - a, U);
        wynik = max({wynik, U, D});
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
