// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odpowiadamy na zapytania offline: r rosnie, a dla kazdego l trzymamy v[l] = NWW(a[l..r]) mod M
//    i h[l] = sume v[l] po wszystkich dotychczasowych r. Odpowiedz na (l,r) to suma h na [l,r].
// 2. NWW to iloczyn po potegach p^i dzielacych cos w przedziale, kazda daje czynnik p. Gdy dochodzi a[r],
//    to dla kazdego p^i | a[r] mnozymy v[l] przez p dla l > ostatnie wystapienie p^i. Dzielenia nie ma, wiec M moze byc dowolne.
// 3. Czynniki o tym samym ostatnim wystapieniu laczymy w jedno mnozenie. Wtedy mnozen jest zamortyzowanie O(1)
//    na kazda liczbe pierwsza dzielaca a[r].
// 4. Drzewo przedzialowe z leniwym znacznikiem (c, m): h += c*v, potem v *= m. Koniec kroku r to znacznik (1,1) w korzeniu.
// 5. Pozycje > r maja v=0, wiec wszystkie operacje sa na sufiksach.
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

const int N=1e5+5,A=1e6+5;
typedef unsigned uint;
uint M,V[4*N],H[4*N],mu[4*N],hc[4*N]; // sumy v i h oraz znaczniki
int n,spf[A],last_[A];

uint mul(uint a,uint b){ // a*b mod M jedna instrukcja dzielenia (wynik ilorazu < 2^32)
    ull x=(ull)a*b;
    uint q,r;
    asm("divl %4":"=a"(q),"=d"(r):"a"((uint)x),"d"((uint)(x>>32)),"r"(M):"cc");
    return r;
}

uint add(uint a,uint b){ return a+b>=M?a+b-M:a+b; }

void app(int o,uint m,uint c){ // h += c*v, v *= m
    if(c){
        H[o]=add(H[o],mul(c,V[o]));
        hc[o]=add(hc[o],mul(c,mu[o]));
    }
    if(m!=1){
        V[o]=mul(V[o],m);
        mu[o]=mul(mu[o],m);
    }
}

void push(int o){
    if(mu[o]==1 && !hc[o]) return;
    app(2*o,mu[o],hc[o]);
    app(2*o+1,mu[o],hc[o]);
    mu[o]=1; hc[o]=0;
}

void pull(int o){
    V[o]=add(V[2*o],V[2*o+1]);
    H[o]=add(H[2*o],H[2*o+1]);
}

void mulSuf(int o,int l,int r,int p,uint m){ // v *= m na [p,n]
    if(l>=p){ app(o,m,0); return; }
    push(o);
    int s=(l+r)/2;
    if(p<=s) mulSuf(2*o,l,s,p,m);
    mulSuf(2*o+1,s+1,r,p,m);
    pull(o);
}

void put(int o,int l,int r,int p,uint x){ // v[p] = x
    if(l==r){ V[o]=x; return; }
    push(o);
    int s=(l+r)/2;
    if(p<=s) put(2*o,l,s,p,x);
    else put(2*o+1,s+1,r,p,x);
    pull(o);
}

uint sumSuf(int o,int l,int r,int p){ // suma h na [p,n]
    if(l>=p) return H[o];
    push(o);
    int s=(l+r)/2;
    uint x=sumSuf(2*o+1,s+1,r,p);
    return p<=s?add(x,sumSuf(2*o,l,s,p)):x;
}

void solve(){
    n=rd();
    int q=rd();
    M=rd();
    for(int i=2;i<A;i++) if(!spf[i])
        for(int j=i;j<A;j+=i) if(!spf[j]) spf[j]=i; // najmniejszy dzielnik pierwszy
    fill(mu,mu+4*N,1);
    vector<int>a(n+1);
    for(int i=1;i<=n;i++) a[i]=rd();
    vector<vector<pii>>qs(n+1);
    for(int i=0;i<q;i++){
        int l=rd(),r=rd();
        qs[r].pb({l,i});
    }
    vector<uint>ans(q);
    for(int r=1;r<=n;r++){
        vector<pii>ch; // (ostatnie wystapienie potegi, czynnik)
        for(int x=a[r];x>1;){
            int p=spf[x],pw=1;
            while(x%p==0){
                x/=p;
                pw*=p;
                ch.pb({last_[pw],p});
                last_[pw]=r;
            }
        }
        sort(ch.begin(),ch.end());
        for(int i=0,j;i<(int)ch.size();i=j){
            uint m=1;
            for(j=i;j<(int)ch.size() && ch[j].first==ch[i].first;j++) m=mul(m%M,ch[j].second%M);
            if(ch[i].first<r-1) mulSuf(1,1,n,ch[i].first+1,m);
        }
        put(1,1,n,r,a[r]%M);
        app(1,1,1); // dopisujemy biezace v do historii
        for(auto [l,i]:qs[r]) ans[i]=sumSuf(1,1,n,l);
    }
    for(uint x:ans) cout<<x<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
