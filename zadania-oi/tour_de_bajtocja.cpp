// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Krawedzi miedzy miastami spoza klubu (numery > k) nigdy nie trzeba blokowac: sklejamy je w zbiory (find-union).
// 2. Kazdy taki zbior jest spojny, wiec traktujemy go jak jeden wierzcholek.
// 3. Cykl przez miasto klubu nie istnieje dokladnie wtedy, gdy pozostale krawedzie tworza na tych wierzcholkach las.
// 4. Zostawiamy wiec dowolny las rozpinajacy, a kazda krawedz zamykajaca cykl blokujemy.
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

int p[1000005],a[2000005],b[2000005];

int fnd(int x){
    while(p[x]!=x) x=p[x]=p[p[x]];
    return x;
}
// laczy zbiory, zwraca false, gdy byly juz polaczone
bool join(int x,int y){
    x=fnd(x), y=fnd(y);
    if(x==y) return false;
    p[x]=y;
    return true;
}

void solve(){
    int n=rd(),m=rd(),k=rd();
    iota(p,p+n+1,0);
    for(int i=0;i<m;i++){
        a[i]=rd(), b[i]=rd();
        if(a[i]>k && b[i]>k) join(a[i],b[i]);
    }
    vector<int> res;
    for(int i=0;i<m;i++) if((a[i]<=k || b[i]<=k) && !join(a[i],b[i])) res.pb(i);
    cout<<res.size()<<'\n';
    for(int i:res) cout<<a[i]<<' '<<b[i]<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
