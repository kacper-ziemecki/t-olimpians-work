// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczba probek panstwa rosnie z czasem, wiec numer deszczu mozna wyszukiwac binarnie - dla wszystkich panstw naraz.
// 2. Deszcz to dodanie na przedziale (luku), a stan stacji to odczyt punktu: drzewo Fenwicka na roznicach.
// 3. go(l,r,panstwa): ustawiamy drzewo na stan po deszczach 1..mid, sumujemy sektory kazdego panstwa i dzielimy
//    panstwa na gotowe (ida do l..mid) i pozostale.
// 4. Deszcz numer k+1 oznacza NIE. Sumowanie przerywamy po osiagnieciu celu, zeby nie przekroczyc zakresu.
// 5. Razem O((m+k) log k log m).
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

const int N=300005;
int n,m,k,cur,need[N],L[N],R[N],A[N],res[N];
vector<int> sec[N];
ll t[N];

void add(int p,ll v){ for(;p<=m;p+=p&-p) t[p]+=v; }

// dodaje (sg=1) lub cofa (sg=-1) deszcz i
void rain(int i,int sg){
    ll v=(ll)sg*A[i];
    add(L[i],v);
    add(R[i]+1,-v);
    if(L[i]>R[i]) add(1,v);
}

void go(int l,int r,const vector<int>& who){
    if(who.empty()) return;
    if(l==r){
        for(int x:who) res[x]=l;
        return;
    }
    int mid=(l+r)/2;
    while(cur<mid) rain(++cur,1);
    while(cur>mid) rain(cur--,-1);
    vector<int> a,b;
    for(int x:who){
        ll s=0;
        for(int p:sec[x]){
            for(;p;p-=p&-p) s+=t[p];
            if(s>=need[x]) break;
        }
        (s>=need[x] ? a : b).pb(x);
    }
    go(l,mid,a);
    go(mid+1,r,b);
}

void solve(){
    n=rd();
    m=rd();
    for(int i=1;i<=m;i++) sec[rd()].pb(i);
    for(int i=1;i<=n;i++) need[i]=rd();
    k=rd();
    for(int i=1;i<=k;i++) L[i]=rd(), R[i]=rd(), A[i]=rd();
    vector<int> who(n);
    iota(who.begin(),who.end(),1);
    go(1,k+1,who);
    for(int i=1;i<=n;i++){
        if(res[i]>k) cout<<"NIE\n";
        else cout<<res[i]<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
