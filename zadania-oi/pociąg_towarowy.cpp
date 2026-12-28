// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wagon i mogl byc j-tym na liscie Bitka, gdy a[i]=b[j], pierwsze j-1 pozycji listy miesci sie w a[1..i-1],
//    a pozostale m-j pozycji miesci sie w a[i+1..n].
// 2. Najdluzszy prefiks b mieszczacy sie w prefiksie a (i tak samo sufiks) liczymy zachlannie: pre[i], suf[i].
// 3. Warunek daje przedzial: m-suf[i+1] <= j <= pre[i-1]+1. Wystarczy sprawdzic binarnie,
//    czy na liscie pozycji wartosci a[i] w ciagu b jest cos z tego przedzialu.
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
    int n=rd(),m=rd(),k=rd();
    vector<int>a(n+2),b(m+2),pre(n+2),suf(n+2);
    vector<vector<int>>pos(k+1);
    for(int i=1;i<=n;i++) a[i]=rd();
    for(int j=1;j<=m;j++){
        b[j]=rd();
        pos[b[j]].pb(j);
    }
    for(int i=1;i<=n;i++) pre[i]=pre[i-1]+(pre[i-1]<m && a[i]==b[pre[i-1]+1]);
    for(int i=n;i;i--) suf[i]=suf[i+1]+(suf[i+1]<m && a[i]==b[m-suf[i+1]]);
    for(int i=1;i<=n;i++){
        auto &v=pos[a[i]];
        auto it=lower_bound(v.begin(),v.end(),m-suf[i+1]);
        bool ok=it!=v.end() && *it<=pre[i-1]+1;
        cout<<(i>1?" ":"")<<ok;
    }
    cout<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
