// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ostatnie cyfry (ost) - II OIG, etap III

    Obserwacje:
    1. Szukamy x z [0, 10^k - 1] takich, że x^a = x (mod 10^k).
    2. Jeśli x spełnia warunek modulo 10^(j+1), to x mod 10^j spełnia go modulo 10^j,
       więc rozwiązania budujemy cyfra po cyfrze: do każdego rozwiązania r modulo 10^j
       dopisujemy z przodu cyfrę d (y = r + d * 10^j) i sprawdzamy y modulo 10^(j+1).
    3. Rozwiązań na każdym poziomie jest mało (z chińskiego twierdzenia o resztach co
       najwyżej kilkanaście), a iloczyny < 10^18 mieszczą się w long long.
    Złożoność: O(k * 10 * liczba rozwiązań).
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
    int k, a;
    cin >> k >> a;
    vector<long long> S = {0}; // rozwiązania modulo 10^j
    long long p = 1;           // 10^j
    for(int j = 0; j < k; j++){
        long long M = p * 10;
        vector<long long> nowe;
        for(long long d = 0; d < 10; d++)
            for(long long r : S){
                long long y = r + d * p, w = y;
                for(int t = 1; t < a; t++) w = w * y % M; // w = y^a mod 10^(j+1)
                if(w == y) nowe.pb(y);
            }
        S = nowe;
        p = M;
    }
    sort(S.begin(), S.end());
    for(size_t i = 0; i < S.size(); i++) cout << S[i] << (i + 1 < S.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
