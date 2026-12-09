// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Flaga (flaga) - VIII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Odcinki z punktów podziału do przeciwległych wierzchołków to czewiany dzielące boki
       w stosunku 1:K (cyklicznie), więc pole środkowego trójkąta daje twierdzenie Routha.
    2. Dla równych stosunków x = y = z = K: pole / pole flagi = (K - 1)^2 / (K^2 + K + 1)
       (K = 2 daje znane 1/7, K = 1 to środkowe - przecinają się w jednym punkcie).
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
    double K;
    cin >> K;
    cout << fixed << setprecision(5) << (K - 1) * (K - 1) / (K * K + K + 1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
