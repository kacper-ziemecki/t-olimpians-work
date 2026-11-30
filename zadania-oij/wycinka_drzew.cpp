// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wycinka drzew (wyc) - XVI OIJ, I etap

    Obserwacje:
    1. Suma wszystkich wysokości jest stała, więc minimalizacja sumy wyciętych drzew
       = maksymalizacja sumy pozostawionych.
    2. Pozycje rosną, więc wystarczy, by kolejne pozostawione drzewa były oddalone o >= D.
    3. dp[i] = największa suma pozostawionych drzew, gdy i jest ostatnim pozostawionym:
       dp[i] = C[i] + max(0, max{dp[j] : X[j] <= X[i] - D}).
    4. Drzewa j z X[j] <= X[i] - D tworzą prefiks, który rośnie razem z i - wystarczy wskaźnik
       oraz indeks maksimum dp na prefiksie (pm[]), żeby odtworzyć rozwiązanie.
    5. Pozostawione drzewa odczytujemy po wskaźnikach par[], wszystkie inne wycinamy.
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

typedef long long ll;

void solve(){
    int n;
    ll d;
    cin >> n >> d;
    vector<ll> x(n), c(n);
    for(auto &v : x) cin >> v;
    for(auto &v : c) cin >> v;

    vector<ll> dp(n);
    vector<int> par(n, -1); // poprzednie pozostawione drzewo
    vector<int> pm(n);      // pm[i] = indeks największego dp wśród drzew 0..i
    ll total = 0;
    int p = 0;              // drzewa 0..p-1 stoją w odległości >= D przed drzewem i
    for(int i = 0; i < n; i++){
        total += c[i];
        while(x[p] <= x[i] - d) p++; // p nie dojdzie do i, bo D >= 1 (obs. 4)
        dp[i] = c[i];
        if(p > 0){
            par[i] = pm[p - 1];
            dp[i] += dp[pm[p - 1]];
        }
        pm[i] = (i > 0 && dp[pm[i - 1]] >= dp[i]) ? pm[i - 1] : i;
    }

    // odtworzenie pozostawionych drzew (obs. 5)
    vector<bool> keep(n, false);
    for(int v = pm[n - 1]; v != -1; v = par[v]) keep[v] = true;
    vector<int> cut;
    for(int i = 0; i < n; i++) if(!keep[i]) cut.pb(i + 1);

    cout << total - dp[pm[n - 1]] << endl;
    cout << cut.size() << endl;
    for(int i = 0; i < (int)cut.size(); i++) cout << cut[i] << (i + 1 < (int)cut.size() ? " " : "");
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
