// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sumy (sum) - XI OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Element a[i] (numeracja od 1) należy do i * (n - i + 1) przedziałów (początek w 1..i,
       koniec w i..n), więc wynik = suma a[i] * i * (n - i + 1).
    2. Wynik może sięgać ~1.7 * 10^23 - nie mieści się w long long (a __int128 nie ma na 32-bitowej
       sprawdzarce). Każdy składnik <= 10^9 * 2.5 * 10^9 mieści się w long long, więc sumujemy
       w systemie o podstawie 10^18: część niska i wysoka.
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
    const long long BASE = 1000000000000000000LL; // 10^18
    long long n;
    cin >> n;
    long long hi = 0, lo = 0; // wynik = hi * 10^18 + lo
    for(long long i = 1; i <= n; i++){
        long long a;
        cin >> a;
        lo += a * (i * (n - i + 1)); // <= 2.5 * 10^18, lo < 3.5 * 10^18
        hi += lo / BASE;
        lo %= BASE;
    }
    if(hi > 0) cout << hi << setw(18) << setfill('0') << lo << endl;
    else cout << lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
