// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Grzbiet i dolina to zawsze cala spojna skladowa pol o tej samej wysokosci (sasiedztwo 8 stron).
// 2. Dla kazdej skladowej robimy BFS i sprawdzamy, czy ma wyzszego i czy ma nizszego sasiada.
// 3. Brak wyzszego = grzbiet, brak nizszego = dolina (cala mapa rowna liczy sie jako oba).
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

int n,h[1005][1005];
bool vis[1005][1005];

void solve(){
    cin >> n;
    for(int i=0;i<n;i++) for(int j=0;j<n;j++) cin >> h[i][j];
    int top=0,low=0;
    vector<int> q;
    for(int s=0;s<n*n;s++) if(!vis[s/n][s%n]){
        bool higher=0,lower=0;
        q.assign(1,s);
        vis[s/n][s%n]=1;
        while(!q.empty()){
            int x=q.back()/n, y=q.back()%n;
            q.pop_back();
            for(int a=max(0,x-1);a<=min(n-1,x+1);a++) for(int b=max(0,y-1);b<=min(n-1,y+1);b++){
                if(h[a][b]>h[x][y]) higher=1;
                else if(h[a][b]<h[x][y]) lower=1;
                else if(!vis[a][b]) vis[a][b]=1, q.pb(a*n+b);
            }
        }
        top+=!higher;
        low+=!lower;
    }
    cout << top << ' ' << low << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
