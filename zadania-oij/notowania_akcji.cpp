// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Notowania akcji (not) - XIV OIJ, II etap (próbne)

    Obserwacje:
    1. Dzielimy ciąg na maksymalne ściśle rosnące spójne kawałki. Każdy K-fragment leży w całości
       w jednym takim kawałku, a kawałek długości L zawiera max(0, L - K + 1) K-fragmentów.
    2. Niech cnt[L] - liczba kawałków długości L. Wtedy odpowiedź(K) = suma po L >= K cnt[L] * (L - K + 1)
       = S2[K] - (K - 1) * S1[K], gdzie S1[K] = suma cnt[L], S2[K] = suma cnt[L] * L (sumy sufiksowe).
    Złożoność: O(N + Q).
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
    cin >> n;
    vector<long long> a(n), cnt(n + 2, 0);
    for(auto &x : a) cin >> x;
    int len = 1;
    for(int i = 1; i <= n; i++){
        if(i < n && a[i] > a[i - 1]) len++;
        else{ cnt[len]++; len = 1; } // koniec maksymalnego rosnącego kawałka
    }
    vector<long long> s1(n + 2, 0), s2(n + 2, 0);
    for(int L = n; L >= 1; L--){
        s1[L] = s1[L + 1] + cnt[L];
        s2[L] = s2[L + 1] + cnt[L] * L;
    }
    int q;
    cin >> q;
    while(q--){
        long long k;
        cin >> k;
        cout << s2[k] - (k - 1) * s1[k] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
