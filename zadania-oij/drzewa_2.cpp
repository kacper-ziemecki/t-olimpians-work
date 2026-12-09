// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Drzewa (drzewa) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Liczba ustawień a + b + c drzew trzech rodzajów to współczynnik wielomianowy
       (a + b + c)! / (a! b! c!).
    2. Modulo liczby pierwszej 10^9 + 7 dzielimy przez mnożenie przez odwrotność
       (małe twierdzenie Fermata).
    Złożoność: O(a + b + c + log MOD).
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

long long potega(long long a, long long w){
    long long r = 1;
    a %= MOD;
    while(w){
        if(w & 1) r = r * a % MOD;
        a = a * a % MOD;
        w >>= 1;
    }
    return r;
}

void solve(){
    int a, b, c;
    cin >> a >> b >> c;
    vector<long long> f(a + b + c + 1, 1);
    for(int i = 1; i <= a + b + c; i++) f[i] = f[i - 1] * i % MOD;
    long long mian = f[a] * f[b] % MOD * f[c] % MOD;
    cout << f[a + b + c] * potega(mian, MOD - 2) % MOD << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
