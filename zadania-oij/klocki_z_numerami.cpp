// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Klocki z numerami (kzn) - XIII MOI, zawody indywidualne, etap I

    Obserwacje:
    1. W kolekcji imponującej zbiór S użytych numerów spełnia: suma x po x z S = n
       (numer x zajmuje dokładnie x klocków). Każdy zbiór różnych liczb o sumie n jest dobry.
    2. Dla ustalonego S nie zmieniamy co najwyżej min(cnt[x], x) klocków z numerem x (x z S);
       wszystkie pozostałe klocki przenumerowujemy. Minimalizujemy zmiany = maksymalizujemy
       liczbę klocków pozostawionych.
    3. To plecak 0/1: przedmiot x (1..n) ma wagę x i wartość min(cnt[x], x); pojemność dokładnie n.
       Odpowiedź = n - dp[n].
    Złożoność: O(n^2).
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
    vector<int> cnt(n + 1, 0);
    for(int i = 0; i < n; i++){
        int a;
        cin >> a;
        if(a <= n) cnt[a]++; // numery > n i tak trzeba zmienić
    }
    const int NEG = -1e9;
    vector<int> dp(n + 1, NEG); // dp[s] = max liczba zostawionych klocków przy sumie numerów s
    dp[0] = 0;
    for(int x = 1; x <= n; x++){
        int val = min(cnt[x], x);
        for(int s = n; s >= x; s--)
            if(dp[s - x] != NEG) dp[s] = max(dp[s], dp[s - x] + val);
    }
    cout << n - dp[n] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
