// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najmniejszego z szukamy binarnie.
// 2. Dla danego z najpierw wygladzamy teren: x_i = min po j z (x_j + z*|i-j|), dwa przejscia tablicy. To ruchy konieczne.
// 3. Jesli dokopujemy sie do wody w k, to x_i nie moze przekroczyc z*|i-k|. Obnizamy wiec x_i tam, gdzie x_i > z*|i-k|.
// 4. Po wygladzeniu x_i+z*i nie maleje, a x_i-z*i nie rosnie. Obnizane pola tworza wiec przedzial [l,r] wokol k,
//    a jego konce przesuwaja sie monotonicznie wraz z k (dwa wskazniki).
// 5. Koszt dla k = suma x na [l,r] minus z*(1+..+(k-l) + 1+..+(r-k)), liczony z sum prefiksowych.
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

typedef long long ll;

// szybkie wczytywanie liczb calkowitych
ll rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    ll x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

int n,x[1000005],y[1000005];
ll m,s[1000005];

// miejsce k, dla ktorego wystarczy m ruchow przy nachyleniu z, albo 0
int dig(ll z){
    for(int i=1;i<=n;i++) y[i]=i>1 ? min((ll)x[i],y[i-1]+z) : x[i];
    for(int i=n-1;i;i--) y[i]=min((ll)y[i],y[i+1]+z);
    ll cost=0;
    for(int i=1;i<=n;i++) cost+=x[i]-y[i], s[i]=s[i-1]+y[i];
    for(int k=1,l=1,r=1;k<=n;k++){
        while(y[l]<=z*(k-l)) l++;
        r=max(r,k);
        while(r<n && y[r+1]>z*(r+1-k)) r++;
        ll a=k-l,b=r-k;
        if(cost+s[r]-s[l-1]-z*(a*(a+1)/2+b*(b+1)/2)<=m) return k;
    }
    return 0;
}

void solve(){
    n=rd(), m=rd();
    for(int i=1;i<=n;i++) x[i]=rd();
    ll lo=0,hi=1e9;
    while(lo<hi){
        ll mid=(lo+hi)/2;
        if(dig(mid)) hi=mid;
        else lo=mid+1;
    }
    cout<<dig(lo)<<' '<<lo<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
