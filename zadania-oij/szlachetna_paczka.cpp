// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szlachetna paczka (paczka) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Liczba wielokrotności x w [P, K] to K/x - (P-1)/x.
    2. Jeśli Jaś idzie pierwszy, roznosi do wszystkich wielokrotności J.
    3. Jeśli pierwszy jest Staś, Jaś pomija domy podzielne przez S, czyli odejmujemy wielokrotności
       nww(J, S) (do 10^18, mieści się w long long).
    Złożoność: O(log min(J, S)).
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

long long P, K;
long long ile(long long x){ return K / x - (P - 1) / x; }

void solve(){
    long long J, S;
    char kto;
    cin >> P >> K >> J >> S >> kto;
    long long wynik = ile(J);
    if(kto == 'S') wynik -= ile(J / __gcd(J, S) * S);
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
