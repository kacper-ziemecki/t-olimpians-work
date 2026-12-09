// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zamieszanie w poczekalni (zamieszanie) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Kartek z numerem >= x jest n (m - x + 1) <= n m - x + 1 = liczba krzeseł o numerach >= x,
       więc każdy pacjent znajdzie wolne krzesło, a na końcu zajęte są wszystkie krzesła 1..n m.
    2. Odszkodowanie pacjenta to (numer krzesła - wylosowany numer), więc suma nie zależy od
       kolejności: (1 + ... + n m) - n (1 + ... + m).
    Złożoność: O(1).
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
    long long n, m;
    cin >> n >> m;
    long long N = n * m;
    cout << N * (N + 1) / 2 - n * (m * (m + 1) / 2) << endl; // suma krzeseł - suma losów
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
