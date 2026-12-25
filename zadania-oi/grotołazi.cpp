// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdy grotolaz ma wlasny pierwszy i wlasny ostatni korytarz, a srodek drogi moga dzielic.
// 2. Wazne jest tylko, do ktorej komory a wchodzi z komory 1 i z ktorej komory b wchodzi do n. Z a musi sie dac dojsc do b.
// 3. To skojarzenie w grafie dwudzielnym: komory a z komorami b.
// 4. Korytarz prosto z 1 do n to jeden dodatkowy grotolaz.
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

int n;
bool kraw[205][205], dojscie[205][205], odw[205];
int para[205]; // komora przed n -> komora po 1

bool kojarz(int a){
    for(int b = 2; b < n; b++) if(dojscie[a][b] && kraw[b][n] && !odw[b]){
        odw[b] = 1;
        if(!para[b] || kojarz(para[b])){
            para[b] = a;
            return 1;
        }
    }
    return 0;
}

void solve(){
    cin >> n;
    for(int i = 1; i < n; i++){
        int m;
        cin >> m;
        while(m--){
            int j;
            cin >> j;
            kraw[i][j] = 1;
        }
    }
    // dojscie[i][j]: z i da sie dojsc do j (krawedzie ida do wiekszych numerow)
    for(int i = n; i >= 1; i--){
        dojscie[i][i] = 1;
        for(int j = i + 1; j <= n; j++) if(kraw[i][j])
            for(int k = j; k <= n; k++) dojscie[i][k] |= dojscie[j][k];
    }
    int wyn = kraw[1][n];
    for(int a = 2; a < n; a++) if(kraw[1][a]){
        memset(odw, 0, sizeof odw);
        wyn += kojarz(a);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
