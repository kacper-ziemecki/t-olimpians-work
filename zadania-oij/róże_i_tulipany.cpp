// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Róże i tulipany (kwiaty) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Okna [i, i+K-1] i [i+1, i+K] mają parzyście wiele róż, więc x_{i+K} ma tę samą
       parzystość co x_i - ciąg jest okresowy z okresem K i wyznacza go pierwsze K kwiatów.
    2. Pierwsze K kwiatów musi mieć parzystą liczbę róż: takich ciągów jest 2^(K-1)
       (ostatni kwiat jest wymuszony przez poprzednie).
    3. K <= 10^18 - szybkie potęgowanie modulo 10^9 + 7.
    Złożoność: O(log K).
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

const long long MOD = 1000000007;

void solve(){
    long long N, K;
    cin >> N >> K;
    long long w = K - 1, a = 2, r = 1;
    while(w){
        if(w & 1) r = r * a % MOD;
        a = a * a % MOD;
        w >>= 1;
    }
    cout << r << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
