// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ogrodnik (ogr) - VII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Pierwszy dom może mieć dowolny z K kolorów, każdy następny - dowolny poza kolorem
       poprzedniego, czyli K - 1 możliwości.
    2. Wynik K * (K - 1)^(N - 1) mod 10^9 + 9 - szybkie potęgowanie (N do 10^18).
    Złożoność: O(log N).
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

long long pot(long long a, long long e){
    long long r = 1;
    a %= MOD;
    while(e){
        if(e & 1) r = r * a % MOD;
        a = a * a % MOD;
        e >>= 1;
    }
    return r;
}

void solve(){
    long long n, k;
    cin >> n >> k;
    cout << k % MOD * pot(k - 1, n - 1) % MOD << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
