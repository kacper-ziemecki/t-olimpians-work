// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najgorszym sabotazysta jest lisc, a bunt obejmuje zawsze cale poddrzewo pewnego pracownika.
// 2. Niech f[v] to najwieksza wartosc, ponizej ktorej poddrzewo v moze sie w calosci zbuntowac.
//    Dla liscia f=1, a dla pozostalych f[v] = max po dzieciach c z min(f[c], size[c]/(size[v]-1)).
// 3. Wynik to najwieksze f[v] wsrod poddrzew wiekszych niz k (albo 0, gdy takich nie ma).
// 4. Przelozony ma mniejszy numer, wiec wystarczy isc po numerach malejaco.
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

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

void solve(){
    int n=rd(),k=rd();
    vector<int> p(n+1),sz(n+1,1);
    vector<double> f(n+1);
    for(int i=2;i<=n;i++) p[i]=rd();
    for(int i=n;i>1;i--) sz[p[i]]+=sz[i];
    double ans=0;
    for(int i=n;i;i--){
        if(sz[i]==1) f[i]=1;
        if(sz[i]>k) ans=max(ans,f[i]);
        if(i>1) f[p[i]]=max(f[p[i]],min(f[i],1.0*sz[i]/(sz[p[i]]-1)));
    }
    cout<<fixed<<setprecision(10)<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
