// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Szpieg (szpieg) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Szukamy słów długości N bez prefikso-sufiksu (słów nieobramowanych): żaden właściwy prefiks
       nie może być równy sufiksowi tej samej długości.
    2. Jeśli słowo ma obramowanie, to ma też najkrótsze, które samo jest nieobramowane i ma długość
       co najwyżej N/2. Stąd rekurencja: u(1) = M, u(2n+1) = M u(2n) (środkowa litera dowolna),
       u(2n) = M u(2n-1) - u(n) (odejmujemy słowa postaci x x, x nieobramowane).
    3. Liczymy modulo 10^9 + 9 (uwaga: nie 10^9 + 7).
    Złożoność: O(N).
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

const long long MOD = 1e9 + 9;

void solve(){
    int N;
    long long M;
    cin >> N >> M;
    M %= MOD;
    vector<long long> u(N + 1);
    u[1] = M;
    for(int n = 2; n <= N; n++){
        if(n % 2) u[n] = M * u[n - 1] % MOD;                          // dowolna środkowa litera
        else u[n] = ((M * u[n - 1] - u[n / 2]) % MOD + MOD) % MOD;      // minus słowa x x
    }
    cout << u[N] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
