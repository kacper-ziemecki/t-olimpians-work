// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Stabilny ciąg (sta) - XVI OIJ, III etap

    Obserwacje:
    1. NWD(x, y) > 1 <=> x i y mają wspólny dzielnik pierwszy.
    2. dp[i] = długość najdłuższego stabilnego podciągu kończącego się na i-tym elemencie:
       dp[i] = 1 + max po liczbach pierwszych p | A_i z best[p], gdzie best[p] to największe
       dp[j] (j < i) z p | A_j. Potem poprawiamy best[p] dla wszystkich p | A_i.
    3. A_i <= 10^8 rozkładamy dzieleniem przez liczby pierwsze <= 10^4 = sqrt(10^8);
       reszta > 1 jest liczbą pierwszą. Różnych dzielników pierwszych jest <= 8.
    4. best[p] trzymamy jako indeks elementu (mapa po p), a par[i] = poprzedni element
       podciągu - stąd odtwarzamy odpowiedź od końca.
    Złożoność: O(N * pi(10^4)), pi(10^4) = 1229.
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
    // liczby pierwsze <= 10^4 (sito)
    const int LIM = 10000;
    vector<int> primes;
    vector<bool> comp(LIM + 1, false);
    for(int i = 2; i <= LIM; i++)
        if(!comp[i]){
            primes.pb(i);
            for(int j = i * i; j <= LIM; j += i) comp[j] = true;
        }

    int n;
    cin >> n;
    vector<int> a(n), dp(n), par(n, -1);
    for(auto &v : a) cin >> v;

    unordered_map<int, int> best; // p -> indeks elementu z największym dp podzielnego przez p
    for(int i = 0; i < n; i++){
        vector<int> ps; // dzielniki pierwsze A_i (obs. 3)
        int x = a[i];
        for(int p : primes){
            if(p * p > x) break;
            if(x % p == 0){
                ps.pb(p);
                while(x % p == 0) x /= p;
            }
        }
        if(x > 1) ps.pb(x);

        dp[i] = 1; // obs. 2
        for(int p : ps){
            auto it = best.find(p);
            if(it != best.end() && dp[it->second] + 1 > dp[i]) dp[i] = dp[it->second] + 1, par[i] = it->second;
        }
        for(int p : ps){
            auto it = best.find(p);
            if(it == best.end() || dp[it->second] < dp[i]) best[p] = i;
        }
    }

    // odtworzenie podciągu od końca (obs. 4)
    int last = max_element(dp.begin(), dp.end()) - dp.begin();
    vector<int> res;
    for(int v = last; v != -1; v = par[v]) res.pb(v + 1);
    reverse(res.begin(), res.end());
    cout << res.size() << endl;
    for(int i = 0; i < (int)res.size(); i++) cout << res[i] << (i + 1 < (int)res.size() ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
