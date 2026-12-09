// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Średnia (sre) - XII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Po zmazaniu początku i końca zostaje spójny fragment długości >= k; szukamy fragmentu
       o maksymalnej średniej.
    2. Wyszukiwanie binarne po wyniku X: fragment (l, r] ma średnią >= X wtedy i tylko wtedy, gdy
       (S[r] - X*r) - (S[l] - X*l) >= 0, gdzie S to sumy prefiksowe. Dla każdego r bierzemy
       minimum wyrażenia S[l] - X*l po l <= r - k.
    3. 60 iteracji na przedziale [1, 10^6] daje dokładność dużo lepszą niż wymagane 0.001.
    Złożoność: O(n * 60).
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

int n, k;
vector<long long> S;

// czy istnieje fragment długości >= k o średniej >= X
bool ok(double X){
    double mn = 1e18;
    for(int r = k; r <= n; r++){
        int l = r - k;
        mn = min(mn, S[l] - X * l);
        if(S[r] - X * r - mn >= 0) return true;
    }
    return false;
}

void solve(){
    cin >> n >> k;
    S.assign(n + 1, 0);
    for(int i = 1; i <= n; i++){
        long long a;
        cin >> a;
        S[i] = S[i - 1] + a;
    }
    double lo = 0, hi = 1e6 + 1;
    for(int it = 0; it < 60; it++){
        double mid = (lo + hi) / 2;
        if(ok(mid)) lo = mid; else hi = mid;
    }
    cout << fixed << setprecision(3) << lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
