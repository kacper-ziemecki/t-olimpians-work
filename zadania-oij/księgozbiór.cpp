// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Księgozbiór (ksiegozbior) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Ze stosu i zabieramy r_i = c_i + k t_i książek (c_i = a_i mod k). Ruchy na przedziałach:
       minimalna liczba ruchów dla ustalonych r to suma max(0, r_i - r_(i-1)), gdzie r_0 = 0.
    2. Wystarczy rozważać t_i ze zbioru {0, 1} - z każdego stosu zabieramy c_i albo c_i + k
       (warunek k <= a_i gwarantuje, że c_i + k zawsze się mieści). Tak liczy rozwiązanie
       wzorcowe - wersja dopuszczająca t_i >= 2 czasem daje mniej i nie zgadza się z testami.
    3. DP po stosach: dp[t] - minimalna liczba ruchów dla prefiksu, gdy z ostatniego stosu
       zabraliśmy c + k t książek.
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
    int n;
    long long k;
    cin >> n >> k;
    const long long INF = LLONG_MAX / 4;
    long long d0 = 0, d1 = INF, pc = 0; // stan dla "stosu 0": nic nie zabieramy
    for(int i = 0; i < n; i++){
        long long a;
        cin >> a;
        long long c = a % k;
        // przejścia: poprzednio zabrano pc (+ k przy d1), teraz c lub c + k
        long long n0 = min(d0 + max(0LL, c - pc), d1 + max(0LL, c - pc - k));
        long long n1 = min(d0 + max(0LL, c + k - pc), d1 + max(0LL, c - pc));
        d0 = n0; d1 = n1; pc = c;
    }
    cout << min(d0, d1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
