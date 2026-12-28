// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Plot i-j jest dozwolony, gdy nie przechodzi przez zadna owce i odcina parzysta ich liczbe. Wszystkich owiec jest
//    parzyscie, wiec gdy wszystkie ploty sa dozwolone, kazdy trojkat tez ma parzyscie wiele owiec.
// 2. Dla wierzcholka i kazda owca lezy w jednym z klinow miedzy kolejnymi przekatnymi z i -
//    szukamy go binarnie iloczynem wektorowym. Sumy prefiksowe daja liczbe owiec odcietych kazdym plotem.
// 3. f[i][j] = liczba dobrych podzialow wielokata i..j (0, gdy plot i-j jest niedozwolony).
//    Bok i-j nalezy do jednego trojkata (i,k,j), wiec f[i][j] = suma f[i][k]*f[k][j].
// 4. Razem O(n*k*log n + n^3).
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

typedef unsigned long long ull;
typedef pair<int,int> pii;

int x[600],y[600],f[600][600];

void solve(){
    int n,k,m;
    cin>>n>>k>>m;
    for(int i=0;i<n;i++) cin>>x[i]>>y[i];
    vector<pii> s(k);
    for(auto& a:s) cin>>a.first>>a.second;
    vector<vector<char>> good(n,vector<char>(n));
    for(int i=0;i<n;i++){
        vector<int> cnt(n),bad(n);
        for(auto& a:s){
            int px=a.first-x[i],py=a.second-y[i],lo=1,hi=n-1;
            // najwieksze t, dla ktorego owca nie lezy po lewej stronie przekatnej do i+t
            while(hi-lo>1){
                int t=(lo+hi)/2,v=(i+t)%n;
                int c=(x[v]-x[i])*py-(y[v]-y[i])*px;
                if(c==0) bad[t]=1;
                if(c<=0) lo=t;
                else hi=t;
            }
            cnt[lo]++;
        }
        for(int t=1,sum=0;i+t<n;t++){
            good[i][i+t]=sum%2==0 && !bad[t];
            sum+=cnt[t];
        }
    }
    for(int i=n-1;i>=0;i--){
        if(i+1<n) f[i][i+1]=1%m;
        for(int j=i+2;j<n;j++) if(good[i][j]){
            ull r=0;
            for(int t=i+1;t<j;t++) r+=(ull)f[i][t]*f[t][j];
            f[i][j]=r%m;
        }
    }
    cout<<f[0][n-1]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
