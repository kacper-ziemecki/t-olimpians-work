// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech f[k] = najmniejszy udzwig, dla ktorego z danego sufiksu ciagu wezmiemy co najmniej k przedmiotow.
// 2. Dokladamy na poczatek przedmiot w. Udzwig C < w nie zmienia wyniku, a C >= w daje 1 + wynik dla C - w.
// 3. Stad nowe f[k] = f[k] gdy f[k] < w, a w przeciwnym razie w + f[k-1].
// 4. W ciagu roznic f[k] - f[k-1] oznacza to wstawienie w tuz za najdluzszym prefiksem o sumie < w.
// 5. Ciag roznic trzymamy w drzewcu (treap) z sumami poddrzew; na koncu wypisujemy jego sumy prefiksowe.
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

const int N=500005;
int lc[N],rc[N];
unsigned pri[N];
ll val[N],sum[N];

void upd(int t){ sum[t]=sum[lc[t]]+val[t]+sum[rc[t]]; }

// a = najdluzszy prefiks o sumie < w, b = reszta
void split(int t,ll w,int &a,int &b){
    if(!t){ a=b=0; return; }
    if(sum[lc[t]]+val[t]<w){
        split(rc[t],w-sum[lc[t]]-val[t],rc[t],b);
        a=t;
    }else{
        split(lc[t],w,a,lc[t]);
        b=t;
    }
    upd(t);
}

void ins(int &t,int x,ll w){
    if(!t || pri[x]>pri[t]){
        split(t,w,lc[x],rc[x]);
        t=x;
    }else if(sum[lc[t]]+val[t]<w) ins(rc[t],x,w-sum[lc[t]]-val[t]);
    else ins(lc[t],x,w);
    upd(t);
}

void print(int t,ll &s){
    if(!t) return;
    print(lc[t],s);
    s+=val[t];
    cout << s << ' ';
    print(rc[t],s);
}

void solve(){
    int n,root=0;
    cin >> n;
    for(int i=1;i<=n;i++) cin >> val[i];
    mt19937 rng(712);
    for(int i=n;i;i--){
        pri[i]=rng();
        sum[i]=val[i];
        ins(root,i,val[i]);
    }
    ll s=0;
    print(root,s);
    cout << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
