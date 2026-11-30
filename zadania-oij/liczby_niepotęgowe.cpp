// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby niepotęgowe (lic) - XIX OIJ, I etap

    Obserwacje:
    1. Niech P(x) = liczba liczb potęgowych w [2, x]. Liczb niepotęgowych w [1, x] jest
       f(x) = x - P(x). Funkcja f jest niemalejąca, więc szukamy binarnie najmniejszego x,
       dla którego f(x) >= N. Takie x jest niepotęgowe (gdyby było potęgowe, to f(x-1) = f(x)).
    2. Liczba postaci m^k (k - największy możliwy wykładnik) jest b-tą potęgą dla każdego b | k.
       Z włączeń i wyłączeń (funkcja Möbiusa): P(x) = suma po b >= 2 z -mu(b) * (x^(1/b) - 1),
       gdzie x^(1/b) to pierwiastek zaokrąglony w dół. Wystarczą b, dla których 2^b <= x (b < 61).
    3. Potęg jest mało: P(10^18 + 2 * 10^9) < 2 * 10^9, więc odpowiedź leży w [N, N + 2 * 10^9]
       - wystarczy ok. 31 kroków wyszukiwania binarnego.
    4. Pierwiastek b-tego stopnia liczymy przez powl i poprawiamy o +-1 dokładnym sprawdzeniem
       na __int128 (liczby zmiennoprzecinkowe mogą się minimalnie pomylić).
    Złożoność: O(T * 31 * 60).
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

int mu[64]; // funkcja Möbiusa

int mobius(int b){
    int res = 1;
    for(int p = 2; p * p <= b; p++)
        if(b % p == 0){
            b /= p;
            if(b % p == 0) return 0; // p^2 dzieli b
            res = -res;
        }
    if(b > 1) res = -res;
    return res;
}

// czy r^b <= x
bool nieWiecej(ll r, int b, ll x){
    __int128 p = 1;
    for(int i = 0; i < b; i++){
        p *= r;
        if(p > x) return false;
    }
    return true;
}

// największe r takie, że r^b <= x  (obs. 4)
ll pierwiastek(ll x, int b){
    ll r = (ll)powl((long double)x, 1.0L / b);
    while(r > 1 && !nieWiecej(r, b, x)) r--;
    while(nieWiecej(r + 1, b, x)) r++;
    return r;
}

// liczba liczb potęgowych w [2, x]  (obs. 2)
ll P(ll x){
    ll res = 0;
    for(int b = 2; b < 61 && (1LL << b) <= x; b++)
        if(mu[b] != 0) res -= mu[b] * (pierwiastek(x, b) - 1);
    return res;
}

void solve(){
    ll n;
    cin >> n;
    ll lo = n, hi = n + 2000000000LL; // obs. 3
    while(lo < hi){
        ll mid = lo + (hi - lo) / 2;
        if(mid - P(mid) >= n) hi = mid; // f(mid) >= N
        else lo = mid + 1;
    }
    cout << lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    for(int b = 1; b < 64; b++) mu[b] = mobius(b);
    int t;
    cin >> t;
    while(t--) solve();
}
