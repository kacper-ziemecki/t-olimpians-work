// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Pinezki (pin) - XVI OIJ, I etap

    Obserwacje:
    1. Odcinek długości 3^k (k >= 1) ma pinezki tylko w lewej i prawej części (długości 3^(k-1)),
       a końce części się nie pokrywają. Stąd P(k) = 2 * P(k - 1), P(0) = 2, czyli wszystkich
       pinezek jest 2^(N+1). Jeśli K > 2^(N+1), odpowiedź to NIE.
    2. Wszystkie pinezki lewej części leżą przed pinezkami prawej. Numerujemy od 0: i = K - 1.
       Bit o wartości 2^k liczby i (k = N..1) mówi, czy na poziomie k wybieramy prawą część,
       czyli przesuwamy się o 2 * 3^(k-1).
    3. Na samym dole (odcinek długości 1) są dwie pinezki: bit 2^0 dodaje 1.
    4. Pozycja = (i & 1) + suma 2 * 3^(k-1) po zapalonych bitach k >= 1 liczby i.
       Pozycje <= 3^36 < 1.6 * 10^17 mieszczą się w long long.
    Złożoność: O(Q * N).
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
    int n, q;
    cin >> n >> q;
    vector<ll> p3(n + 1, 1); // p3[k] = 3^k
    for(int k = 1; k <= n; k++) p3[k] = p3[k - 1] * 3;
    ll total = 1LL << (n + 1); // liczba pinezek (obs. 1)

    while(q--){
        ll k;
        cin >> k;
        if(k > total){
            cout << "NIE" << endl;
            continue;
        }
        ll i = k - 1, pos = i & 1; // obs. 3
        for(int b = 1; b <= n; b++)
            if(i >> b & 1) pos += 2 * p3[b - 1]; // prawa część na poziomie b (obs. 2)
        cout << pos << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
