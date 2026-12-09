// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Klocki (klo) - III OIG, etap III

    Obserwacje:
    1. Plecak z ograniczeniem liczby przedmiotów: dp[j] = zbiór mas osiągalnych przy
       dokładnie j klockach (j <= k <= 12), masy tylko do s <= 10^6.
    2. Zbiory trzymamy jako bitsety: dodanie klocka m to dp[j] |= dp[j-1] << m
       (j malejąco, żeby nie użyć klocka dwa razy).
    3. Wynik: największa masa <= s osiągalna przy co najwyżej k klockach (0 zawsze jest).
    Złożoność: O(n * k * s / 64).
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

const int S = 1000001;
bitset<S> dp[13];

void solve(){
    int n, k, s;
    cin >> n >> k >> s;
    dp[0][0] = 1;
    for(int i = 0; i < n; i++){
        int m;
        cin >> m;
        if(m > s) continue;
        for(int j = k; j >= 1; j--) dp[j] |= dp[j - 1] << m;
    }
    int wynik = 0;
    for(int j = 0; j <= k; j++)
        for(int v = s; v > wynik; v--) if(dp[j][v]){ wynik = v; break; }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
