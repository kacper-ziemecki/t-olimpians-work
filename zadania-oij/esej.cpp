// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Esej (ese) - XII MOI, zawody indywidualne, etap II

    Obserwacje:
    1. Po usunięciu S2[i..j-1] zostaje prefiks S2[0..i-1] i sufiks S2[j..m-1]; prefiks musi być
       podciągiem początku S1, a sufiks - podciągiem reszty S1.
    2. pre[i] - ile liter S1 zużywa zachłanne dopasowanie prefiksu długości i (lub INF),
       suf[j] - najpóźniejsza pozycja w S1, od której da się dopasować sufiks od j (lub -INF).
       Usunięcie [i, j) jest dobre wtedy i tylko wtedy, gdy pre[i] <= suf[j].
    3. pre i suf są niemalejące, więc dla każdego i najmniejsze dobre j szukamy dwoma wskaźnikami.
    Złożoność: O(n + m).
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
    int n, m;
    string s1, s2;
    cin >> n >> m >> s1 >> s2;
    const int INF = INT_MAX / 2;
    vector<int> pre(m + 1, INF), suf(m + 1, -INF);
    pre[0] = 0;
    for(int i = 0, p = 0; i < m; i++){
        while(p < n && s1[p] != s2[i]) p++;
        if(p == n) break;
        pre[i + 1] = ++p;
    }
    suf[m] = n;
    for(int j = m - 1, p = n - 1; j >= 0; j--){
        while(p >= 0 && s1[p] != s2[j]) p--;
        if(p < 0) break;
        suf[j] = p--;
    }
    int wynik = m;
    for(int i = 0, j = 0; i <= m && pre[i] != INF; i++){
        j = max(j, i);
        while(suf[j] < pre[i]) j++; // suf[m] = n >= pre[i], więc pętla się zatrzyma
        wynik = min(wynik, j - i);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
