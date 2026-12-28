// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Koszt miasta to min(dx,dy), gdzie dx, dy to odleglosci do najblizszej czystej rzeki pionowej i poziomej.
// 2. Niech X(s) = liczba pionowych rzek z dx > s, Y(s) podobnie. Miast o koszcie > s jest P(s) = X(s)*Y(s).
// 3. Zaspokojenie wszystkich miast o koszcie <= t kosztuje P(0)+...+P(t-1) - t*P(t). To rosnie z t, wiec szukamy
//    najwiekszego t mieszczacego sie w budzecie, a reszte wydajemy na miasta o koszcie t+1.
// 4. Luka z L brudnych rzek miedzy czystymi dodaje do X funkcje max(0, L-2s), luka przy brzegu max(0, L-s),
//    a brak czystych rzek - stala. Zmiana stanu rzeki zmienia tylko O(1) luk.
// 5. Drzewo przedzialowe po s: dodawanie funkcji liniowej do X lub Y, suma X*Y i schodzenie po drzewie.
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

struct node{
    ll x,sx,y,sy,xy;                         // sumy: X, s*X, Y, s*Y, X*Y
    ll fx,fy;                                // X i Y w lewym koncu przedzialu
    ll ax,bx,ay,by;                          // odlozone dodawanie a+b*s
};
const int SZ=1<<17;
node t[2*SZ];
int dim[2],z;
set<int> cl[2];                              // czyste rzeki (z wartownikami 0 i dim+1)

ll sq(ll k){ return k*(k+1)*(2*k+1)/6; }

void app(int v,int l,int r,int d,ll a,ll b){
    ll c=r-l+1,s1=(ll)(l+r)*c/2,s2=sq(r)-sq(l-1);
    node &q=t[v];
    if(d==0){
        q.xy+=a*q.y+b*q.sy;
        q.x+=a*c+b*s1;
        q.sx+=a*s1+b*s2;
        q.fx+=a+b*l;
        q.ax+=a;
        q.bx+=b;
    }
    else{
        q.xy+=a*q.x+b*q.sx;
        q.y+=a*c+b*s1;
        q.sy+=a*s1+b*s2;
        q.fy+=a+b*l;
        q.ay+=a;
        q.by+=b;
    }
}

void push(int v,int l,int r){
    node &q=t[v];
    int m=(l+r)/2;
    if(q.ax || q.bx){
        app(2*v,l,m,0,q.ax,q.bx);
        app(2*v+1,m+1,r,0,q.ax,q.bx);
        q.ax=q.bx=0;
    }
    if(q.ay || q.by){
        app(2*v,l,m,1,q.ay,q.by);
        app(2*v+1,m+1,r,1,q.ay,q.by);
        q.ay=q.by=0;
    }
}

// dodaj a+b*s dla s z [0,R]
void add(int v,int l,int r,int R,int d,ll a,ll b){
    if(r<=R){
        app(v,l,r,d,a,b);
        return;
    }
    push(v,l,r);
    int m=(l+r)/2;
    add(2*v,l,m,R,d,a,b);
    if(R>m) add(2*v+1,m+1,r,R,d,a,b);
    node &q=t[v],&e=t[2*v],&f=t[2*v+1];
    q.x=e.x+f.x;
    q.sx=e.sx+f.sx;
    q.y=e.y+f.y;
    q.sy=e.sy+f.sy;
    q.xy=e.xy+f.xy;
    q.fx=e.fx;
    q.fy=e.fy;
}

// luka miedzy kolejnymi czystymi rzekami l i r
void gap(int d,int l,int r,int sign){
    int L=r-l-1;
    bool a=l==0,b=r==dim[d]+1;
    if(L==0) return;
    if(a && b) add(1,0,SZ-1,SZ-1,d,sign*L,0);
    else if(a || b) add(1,0,SZ-1,L-1,d,sign*L,-sign);
    else add(1,0,SZ-1,(L-1)/2,d,sign*L,-2*sign);
}

void toggle(int d,int p){
    bool was=cl[d].erase(p);
    auto it=cl[d].lower_bound(p);
    int r=*it,l=*prev(it);
    int s=was?1:-1;
    gap(d,l,r,s);
    gap(d,l,p,-s);
    gap(d,p,r,-s);
    if(!was) cl[d].insert(p);
}

ll query(ll c){
    if(cl[0].size()==2 && cl[1].size()==2) return 0;
    int v=1,l=0,r=SZ-1;
    ll pre=0;                                // P(0)+...+P(l-1)
    while(l<r){
        push(v,l,r);
        int m=(l+r)/2;
        node &f=t[2*v+1];
        if(pre+t[2*v].xy-(m+1)*(f.fx*f.fy)<=c){
            pre+=t[2*v].xy;
            v=2*v+1;
            l=m+1;
        }
        else{
            v=2*v;
            r=m;
        }
    }
    ll p=t[v].fx*t[v].fy;
    ll res=(ll)dim[0]*dim[1]-p;
    if(p) res+=(c-(pre-l*p))/(l+1);
    return res;
}

void solve(){
    cin >> dim[0] >> dim[1] >> z;
    for(int d=0;d<2;d++){
        string s;
        cin >> s;
        cl[d]={0,dim[d]+1};
        int last=0;
        for(int i=1;i<=dim[d];i++)
            if(s[i-1]=='+'){
                gap(d,last,i,1);
                cl[d].insert(i);
                last=i;
            }
        gap(d,last,dim[d]+1,1);
    }
    while(z--){
        char o;
        ll c;
        cin >> o >> c;
        if(o=='Z') cout << query(c) << '\n';
        else toggle(o=='M',c);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
