// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Optymalizacja mandatów (opt) - XV OIJ, I etap

    Obserwacje:
    1. Sklejenie K i R to K * 10^d(R) + R, gdzie d(R) to liczba cyfr R.
    2. Suma wszystkich R jest stała, więc minimalizujemy sumę K_i * 10^d(R_j) po przypisaniu.
    3. Nierówność o ciągach jednomyślnie/przeciwnie uporządkowanych: sumę iloczynów minimalizuje
       połączenie największych K z najmniejszymi mnożnikami 10^d(R).
       Sortujemy K rosnąco, mnożniki malejąco i łączymy po kolei.
    4. Wynik <= 10^6 * 10^5 * 10^6 = 10^17 - mieści się w long long.
    Złożoność: O(N log N).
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
    vector<long long> k(n), mul(n);
    for(auto &x : k) cin >> x;
    long long ans = 0;
    for(int i = 0; i < n; i++){
        long long r;
        cin >> r;
        ans += r;                 // część R jest stała
        mul[i] = 10;
        while(mul[i] <= r) mul[i] *= 10; // 10^(liczba cyfr r)
    }
    sort(k.begin(), k.end());
    sort(mul.rbegin(), mul.rend());
    for(int i = 0; i < n; i++) ans += k[i] * mul[i]; // najmniejsze K z największymi mnożnikami
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
