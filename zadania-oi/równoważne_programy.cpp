// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Programy sa rownowazne, gdy maja te same instrukcje i dla kazdej pary nieprzemiennej (a,b) kolejnosc wystapien a i b
//    w obu programach jest identyczna.
// 2. Rownowaznie: dla j-tego wystapienia c w obu programach liczba wczesniejszych wystapien kazdej instrukcji b
//    nieprzemiennej z c jest taka sama.
// 3. Zamiast porownywac wiele licznikow, trzymamy hasz H[c] = suma r[b] po wczesniejszych wystapieniach sasiadow b,
//    gdzie r[b] sa losowe 64-bitowe. Instrukcja c dodaje r[c] do haszy sasiadow - najwyzej 1000 prostych operacji.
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

const int N=100005,K=1005;
vector<int> g[K];
int cnt[K],a[N],b[N];
ull r[K],H[K];

// dla kazdego wystapienia hasz wczesniejszych sasiadow, pogrupowane wedlug instrukcji
vector<ull> scan(int n,int k,int* c){
    vector<int> pos(k+2);
    for(int i=0;i<n;i++) pos[c[i]+1]++;
    for(int i=1;i<=k+1;i++) pos[i]+=pos[i-1];
    fill(H,H+k+1,0);
    vector<ull> res(n);
    for(int i=0;i<n;i++){
        res[pos[c[i]]++]=H[c[i]];
        for(int x:g[c[i]]) H[x]+=r[c[i]];
    }
    return res;
}
void solve(){
    int n=rd(),k=rd(),m=rd();
    while(m--){
        int x=rd(),y=rd();
        g[x].pb(y);
        g[y].pb(x);
    }
    mt19937_64 gen(20160412);
    for(int i=1;i<=k;i++) r[i]=gen();
    for(int i=0;i<n;i++) a[i]=rd(), cnt[a[i]]++;
    for(int i=0;i<n;i++) b[i]=rd(), cnt[b[i]]--;
    bool ok=count(cnt,cnt+k+1,0)==k+1;
    cout<<(ok && scan(n,k,a)==scan(n,k,b) ? "TAK" : "NIE")<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
