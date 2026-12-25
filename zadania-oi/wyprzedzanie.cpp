// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech S[i] = d[1]+...+d[i], y[i] = x[i]-S[i]. Przod ciezarowki i w chwili t jest w punkcie
//    S[i] + min po j>=i z (y[j] + v[j]*t), bo blokuja ja tylko ciezarowki z przodu.
// 2. Luka przed Bajtazarem tylko maleje (V > v[i]), wiec na prawy pas moze wrocic miedzy i oraz i+1 tylko w chwili t,
//    w ktorej jego tyl mija przod ciezarowki i.
// 3. Wraca tylko wtedy, gdy ciezarowka i nie byla jeszcze zblokowana, czyli t = (D+x[i])/(V-v[i]),
//    i gdy dla kazdego j>i zachodzi S[i] + y[j] + v[j]*t >= V*t.
// 4. Potrzebne jest wiec minimum prostych y[j]+v[j]*t dla j>i w punkcie t - drzewo Li Chao po posortowanych chwilach t.
// 5. Liczymy dokladnie na ulamkach. Porownanie prostych siega 10^21: gdy roznica jest duza, wystarczy znak z long double,
//    a gdy mala - arytmetyka modulo 2^64 daje ja dokladnie.
// 6. Wynik = 1 (pierwsze wyprzedzanie) + liczba powrotow na prawy pas przed ostatnia ciezarowka.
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

const int N=1e5+5;
ll n,D,W,M,x[N],w[N],m[N],y[N],S[N],P[N],Q[N]; // t[i] = P[i]/Q[i]
int ord[N],pos[N],t[4*N];

bool below(int a,int b,int k){ // czy prosta a lezy nizej niz b w chwili t[k]
    ll dy=y[a]-y[b],c=m[a]*m[b]*Q[k],e=w[a]*m[b]-w[b]*m[a];
    long double v=(long double)dy*c+(long double)e*P[k];
    if(fabsl(v)>1e18L) return v<0;
    return (ll)((ull)dy*(ull)c+(ull)e*(ull)P[k])<0;
}

void add(int o,int l,int r,int i){ // dodaje prosta i
    if(!t[o]){ t[o]=i; return; }
    int s=(l+r)/2;
    if(below(i,t[o],ord[s])) swap(i,t[o]);
    if(l==r) return;
    if(below(i,t[o],ord[l])) add(2*o,l,s,i);
    else if(below(i,t[o],ord[r])) add(2*o+1,s+1,r,i);
}

int best(int p,int k){ // najnizsza prosta w chwili t[k], p - pozycja tej chwili
    int o=1,l=1,r=n,res=0;
    while(1){
        if(t[o] && (!res || below(t[o],res,k))) res=t[o];
        if(l==r) return res;
        int s=(l+r)/2;
        if(p<=s){ o=2*o; r=s; }
        else{ o=2*o+1; l=s+1; }
    }
}

void solve(){
    n=rd(); D=rd(); W=rd(); M=rd();
    for(int i=1;i<=n;i++){
        x[i]=rd();
        S[i]=S[i-1]+rd();
        w[i]=rd();
        m[i]=rd();
        y[i]=x[i]-S[i];
        P[i]=(D+x[i])*m[i]*M;
        Q[i]=W*m[i]-w[i]*M;
        ord[i]=i;
    }
    sort(ord+1,ord+n+1,[](int a,int b){ return P[a]/M*Q[b]<P[b]/M*Q[a]; });
    for(int i=1;i<=n;i++) pos[ord[i]]=i;
    int ans=1;
    add(1,1,n,n);
    for(int i=n-1;i;i--){
        int j=best(pos[i],i);
        // S[i]+y[j] >= (V-v[j])*t[i] po wymnozeniu przez mianowniki
        if((S[i]+y[j])*m[j]*Q[i]>=(D+x[i])*m[i]*Q[j]) ans++;
        add(1,1,n,i);
    }
    cout<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
