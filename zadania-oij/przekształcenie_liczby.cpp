// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przekształcenie liczby (prz) - XIX OIJ, I etap

    Obserwacje:
    1. Mnożenie przez X = a * b (a, b >= 2) kosztuje a * b >= a + b, więc zawsze opłaca się
       mnożyć/dzielić tylko przez liczby pierwsze: zmiana wykładnika liczby pierwszej p o 1
       kosztuje dokładnie p.
    2. Wykładnik p musi się zmienić z e_p(A) na e_p(B), więc koszt >= suma p * |e_p(A) - e_p(B)|.
       Tyle właśnie kosztuje: najpierw podzielić A przez A / g, potem pomnożyć przez B / g,
       gdzie g = NWD(A, B).
    3. Wynik = (suma czynników pierwszych A / g) + (suma czynników pierwszych B / g),
       czynniki liczone z krotnościami. Rozkład próbnym dzieleniem do sqrt(10^12) = 10^6.
    Złożoność: O(sqrt(A) + sqrt(B)).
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

// suma czynników pierwszych x (z krotnościami)
ll sumaCzynnikow(ll x){
    ll s = 0;
    for(ll p = 2; p * p <= x; p++)
        while(x % p == 0){
            s += p;
            x /= p;
        }
    if(x > 1) s += x;
    return s;
}

void solve(){
    ll a, b;
    cin >> a >> b;
    ll g = __gcd(a, b);
    cout << sumaCzynnikow(a / g) + sumaCzynnikow(b / g) << endl; // obs. 3
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
