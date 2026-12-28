// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. To plecak z ograniczona liczba sztuk: dp[s] = najmniejsza liczba banknotow dajaca kwote s.
// 2. Dla nominalu b kwoty o tej samej reszcie z dzielenia przez b licza sie niezaleznie: nowe dp[r + j*b] to minimum z dp[r + i*b] + (j - i) dla j - c <= i <= j.
// 3. Minimum w przesuwajacym sie oknie trzymamy w kolejce monotonicznej, wiec calosc dziala w czasie O(n * k).
// 4. Dla kazdego nominalu i kwoty pamietamy, ile sztuk wzielismy, i od konca odtwarzamy wynik.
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

short ile[200][20001]; // ile sztuk i-tego nominalu w najlepszym ukladzie na kwote s
int b[200], c[200], dp[20001], nowe[20001], kol[20001];

void solve(){
    int n, k;
    cin >> n;
    for(int i = 0; i < n; i++) cin >> b[i];
    for(int i = 0; i < n; i++) cin >> c[i];
    cin >> k;
    fill(dp + 1, dp + k + 1, 1e8);
    for(int i = 0; i < n; i++){
        for(int r = 0; r < b[i] && r <= k; r++){
            int l = 0, p = 0; // kolejka to kol[l..p-1]
            for(int j = 0; r + j * b[i] <= k; j++){
                int x = dp[r + j * b[i]] - j;
                while(l < p && dp[r + kol[p - 1] * b[i]] - kol[p - 1] >= x) p--;
                kol[p++] = j;
                if(kol[l] < j - c[i]) l++;
                nowe[r + j * b[i]] = dp[r + kol[l] * b[i]] + j - kol[l];
                ile[i][r + j * b[i]] = j - kol[l];
            }
        }
        memcpy(dp, nowe, sizeof dp);
    }
    cout << dp[k] << endl;
    for(int i = n - 1; i >= 0; i--){
        int x = ile[i][k];
        k -= x * b[i];
        c[i] = x;
    }
    for(int i = 0; i < n; i++) cout << c[i] << (i + 1 < n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
