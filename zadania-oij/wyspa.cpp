// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wyspa (wyspa) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Jeśli P <= N, wystarczy prostokąt P x 1: (0,0), (P,0), (P,1), (0,1).
    2. W przeciwnym razie bierzemy czworokąt (0,0), (N,0), (N,1), (t,H). Ze wzoru na pole (shoelace):
       2 * pole = N (1 + H) - t. Jest on wypukły dla 0 <= t < N i H >= 2.
    3. Dla kolejnych H wartości 2 * pole wypełniają przedziały [N H + 1, N H + N], więc pokrywają
       wszystko od 2N + 1 do N M + N >= 2P. Bierzemy H = ceil(2P / N) - 1 i t = N (1 + H) - 2P.
    Złożoność: O(T).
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
    int T;
    cin >> T;
    while(T--){
        long long N, M, P;
        cin >> N >> M >> P;
        if(P <= N){ // prostokąt P x 1
            cout << 0 << ' ' << 0 << ' ' << P << ' ' << 0 << ' ' << P << ' ' << 1 << ' ' << 0 << ' ' << 1 << endl;
            continue;
        }
        long long H = (2 * P + N - 1) / N - 1; // najmniejsze H z N (1 + H) >= 2P
        long long t = N * (1 + H) - 2 * P;    // 0 <= t < N
        cout << 0 << ' ' << 0 << ' ' << N << ' ' << 0 << ' ' << N << ' ' << 1 << ' ' << t << ' ' << H << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
