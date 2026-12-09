// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Piękny podział czekolady (piekny) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Odłamujemy lewą część A x x (x < B). Ma być podobna do A x B, a x < B, więc musi być
       obrócona: A / x = B / A, czyli x = A^2 / B musi być całkowite - B dzieli A^2.
    2. Szukamy dzielników A^2 z przedziału (A, A^2]. Dzielniki A^2 łączą się w pary (d, A^2 / d),
       a A jest środkiem, więc jest ich (d(A^2) - 1) / 2.
    3. Dla A = p1^e1 ... pk^ek mamy d(A^2) = (2 e1 + 1) ... (2 ek + 1) - rozkład na czynniki.
    Złożoność: O(sqrt(A)).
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
    long long A;
    cin >> A;
    long long d = 1; // liczba dzielników A^2
    for(long long p = 2; p * p <= A; p++){
        int e = 0;
        while(A % p == 0){ A /= p; e++; }
        d *= 2 * e + 1;
    }
    if(A > 1) d *= 3; // pozostał czynnik pierwszy w pierwszej potędze
    cout << (d - 1) / 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
