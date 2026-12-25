// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech D[i][j] = A[i][j] ^ A[i+1][j] ^ A[i][j+1] ^ A[i+1][j+1] (poza tablica zera).
// 2. Operacja prosta (1,1,i,j) zmienia dokladnie jedno pole D, mianowicie D[i][j].
// 3. Minimalna liczba operacji prostych to liczba jedynek w D.
// 4. Operacja na prostokacie zmienia najwyzej 4 pola D (jego rogi), wiec licznik aktualizujemy w O(1).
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

bool d[1005][1005];

void solve(){
    int n,m,q,cnt=0;
    cin >> n >> m >> q;
    auto flip=[&](int i,int j){
        if(!i || !j) return;
        d[i][j]^=1;
        cnt+=d[i][j] ? 1 : -1;
    };
    while(q--){
        int a,b,c,e;
        cin >> a >> b >> c >> e;
        flip(c,e);
        flip(a-1,e);
        flip(c,b-1);
        flip(a-1,b-1);
        cout << cnt << '\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
