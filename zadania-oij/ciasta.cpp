// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciasta (cia) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Każda liczba > 1 w zestawie zużywa co najmniej jedną liczbę pierwszą, a różne liczby nie mogą
       dzielić żadnej liczby pierwszej. Największy zestaw ma więc 1 + pi(n) elementów: liczbę 1
       i dla każdej liczby pierwszej p <= n dokładnie jedną potęgę p^a <= n.
    2. Liczba sposobów to iloczyn po p <= n liczby potęg p nie większych od n. Dla p > sqrt(n) jest
       to 1, więc wystarczą liczby pierwsze <= 1000.
    Złożoność: O(sqrt(n) log n).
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
    const long long MOD = 1000000033;
    long long n;
    cin >> n;
    long long wynik = 1;
    for(long long p = 2; p * p <= n; p++){
        bool pierwsza = true;
        for(long long d = 2; d * d <= p; d++) if(p % d == 0) pierwsza = false;
        if(!pierwsza) continue;
        long long potegi = 0;
        for(long long q = p; q <= n; q *= p) potegi++;
        wynik = wynik * potegi % MOD;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
