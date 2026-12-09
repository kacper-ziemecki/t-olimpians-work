// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Minimalna liczba (min) - II OIG, etap II

    Obserwacje:
    1. Szukamy najmniejszego q >= 1 takiego, że q * k nie należy do A.
    2. Zbiór A ma n elementów, więc wśród q = 1, ..., n + 1 któreś na pewno jest wolne -
       wystarczy zaznaczyć q = a_i / k dla a_i podzielnych przez k i q <= n + 1.
    3. Wynik q * k <= (n + 1) * 10^12 mieści się w long long.
    Złożoność: O(n).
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
    long long k;
    cin >> n >> k;
    vector<char> jest(n + 2, 0);
    for(int i = 0; i < n; i++){
        long long a;
        cin >> a;
        if(a % k == 0 && a / k <= n + 1) jest[a / k] = 1;
    }
    long long q = 1;
    while(jest[q]) q++;
    cout << q * k << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
