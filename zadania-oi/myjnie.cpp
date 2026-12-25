// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Oplaca sie ustalac tylko ceny rowne budzetom klientow. Numerujemy rozne budzety rosnaco (K wartosci).
// 2. f[l][r][c] - najwiekszy zysk z klientow, ktorych trasa miesci sie w [l,r], gdy ceny w [l,r] maja numer >= c.
// 3. Wybieramy najtansza myjnie k i jej cene c: wszyscy klienci z [l,r] jadacy przez k placa c, jesli ich stac.
//    Reszta klientow lezy w calosci po lewej albo po prawej: f[l][k-1][c]+f[k+1][r][c]+c*ilu.
// 4. Dla ustalonego [l,r] liczbe ilu[k][c] liczymy sumami sufiksowymi. Razem O(n^3*m). Zapamietujemy wybory do odtworzenia.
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

const int N=52,M=4002;
int n,m,K;
int a[M],b[M],c[M],res[N];
int f[N*N/2][M],zero_[M];      // wynik dla pary (l,r)
short best[N*N/2][M];          // najlepszy numer ceny >= c
unsigned char mid_[N*N/2][M];  // najtansza myjnia przy najnizszej cenie dokladnie c
int cnt[N][M],id[N][N];
vector<int> v;                 // rozne budzety

int* get(int l,int r){ return l>r ? zero_ : f[id[l][r]]; }

void build(int l,int r,int p){
    if(l>r) return;
    p=best[id[l][r]][p];
    int k=mid_[id[l][r]][p];
    res[k]=v[p];
    build(l,k-1,p);
    build(k+1,r,p);
}

void solve(){
    cin>>n>>m;
    for(int i=0;i<m;i++) cin>>a[i]>>b[i]>>c[i], v.pb(c[i]);
    sort(v.begin(),v.end());
    v.erase(unique(v.begin(),v.end()),v.end());
    K=v.size();
    for(int i=0;i<m;i++) c[i]=lower_bound(v.begin(),v.end(),c[i])-v.begin();
    int pairs=0;
    for(int len=1;len<=n;len++) for(int l=1;l+len-1<=n;l++){
        int r=l+len-1,x=id[l][r]=pairs++;
        for(int k=l;k<=r;k++) fill(cnt[k],cnt[k]+K,0);
        for(int i=0;i<m;i++) if(a[i]>=l && b[i]<=r) for(int k=a[i];k<=b[i];k++) cnt[k][c[i]]++;
        int* F=f[x];
        fill(F,F+K,-1);
        for(int k=l;k<=r;k++){
            int *L=get(l,k-1),*R=get(k+1,r),s=0;  // s - klienci przez k z budzetem >= p
            for(int p=K-1;p>=0;p--){
                s+=cnt[k][p];
                int y=L[p]+R[p]+s*v[p];
                if(y>F[p]) F[p]=y, mid_[x][p]=k;
            }
        }
        for(int p=K-1;p>=0;p--){
            best[x][p]=p;
            if(p+1<K && F[p+1]>F[p]) F[p]=F[p+1], best[x][p]=best[x][p+1];
        }
    }
    cout<<get(1,n)[0]<<'\n';
    build(1,n,0);
    for(int i=1;i<=n;i++) cout<<res[i]<<(i<n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
