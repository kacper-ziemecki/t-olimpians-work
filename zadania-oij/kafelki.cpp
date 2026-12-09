// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kafelki (kaf) - XI OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Kafelek o boku x wykłada podłogę a x b wtedy i tylko wtedy, gdy x dzieli a i b,
       czyli gdy x dzieli g = nwd(a, b).
    2. cnt[x] - liczba rodzajów kafelków o boku x. F[g] = suma cnt[d] po dzielnikach d liczby g;
       liczymy ją sitem: każde d dokłada cnt[d] do swoich wielokrotności (V/1 + V/2 + ... = V log V).
    3. Odpowiedź na zapytanie to F[nwd(a, b)].
    Złożoność: O(V log V + m log V), V = 10^6.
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
    const int V = 1000000;
    int n, m;
    cin >> n >> m;
    vector<int> cnt(V + 1, 0), F(V + 1, 0);
    for(int i = 0; i < n; i++){
        int x;
        cin >> x;
        cnt[x]++;
    }
    for(int d = 1; d <= V; d++)
        if(cnt[d])
            for(int k = d; k <= V; k += d) F[k] += cnt[d];
    while(m--){
        int a, b;
        cin >> a >> b;
        cout << F[__gcd(a, b)] << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
