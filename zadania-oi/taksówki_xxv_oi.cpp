// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ranking jest zgodny z d, gdy kazda para sasiadow (a przed b) spelnia
//    s_a + c_a*d <= s_b + c_b*d. Daje to ograniczenie d z gory, z dolu albo brak mozliwosci.
// 2. Wystarczy znac najwieksze dolne (L) i najmniejsze gorne (U) ograniczenie - trzymamy je
//    w drzewie przedzialowym. Zamiana pozycji zmienia najwyzej 4 pary sasiadow.
// 3. Liczniki i mianowniki ograniczen sa mniejsze niz 10^9, wiec jako odpowiedz dobre jest samo
//    L (gdy L>0), w przeciwnym razie U, a gdy nie ma ograniczen - 1/1.
// 4. Ulamki porownujemy mnozac na krzyz. Brak gornego ograniczenia to 1/0, a sprzecznosc
//    zapisujemy jako gorne ograniczenie 0/1.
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

const int S=1<<19;
pii lo[2*S],up[2*S]; // ulamki licznik/mianownik
int n,s[S+5],c[S+5],p[S+5];

bool les(const pii &a,const pii &b){ return (ll)a.first*b.second<(ll)b.first*a.second; }

// ograniczenia dla sasiadow na pozycjach i, i+1
void calc(int i){
    int a=p[i],b=p[i+1],x=c[a]-c[b],y=s[b]-s[a]; // x*d <= y
    pii &l=lo[S+i],&u=up[S+i];
    l={0,1};
    u={1,0};
    if(x<0){ if(y<0) l={-y,-x}; }
    else if(x>0) u=y>0 ? pii(y,x) : pii(0,1);
    else if(y<0) u={0,1};
}
void pull(int v){
    lo[v]=les(lo[2*v],lo[2*v+1]) ? lo[2*v+1] : lo[2*v];
    up[v]=les(up[2*v+1],up[2*v]) ? up[2*v+1] : up[2*v];
}
void change(int i){
    if(i<1 || i>=n) return;
    calc(i);
    for(int v=(S+i)/2;v;v/=2) pull(v);
}
void answer(){
    pii l=lo[1],u=up[1];
    if(!u.first || les(u,l)){ cout<<"NIE"<<endl; return; }
    if(!l.first) l=u.second ? u : pii(1,1);
    int g=__gcd(l.first,l.second);
    cout<<l.first/g<<'/'<<l.second/g<<endl;
}

void solve(){
    n=rd();
    for(int i=1;i<=n;i++) s[i]=rd(), c[i]=rd();
    for(int i=1;i<=n;i++) p[i]=rd();
    for(int i=0;i<S;i++){
        lo[S+i]={0,1};
        up[S+i]={1,0};
        if(i && i<n) calc(i);
    }
    for(int v=S-1;v;v--) pull(v);
    answer();
    for(int q=rd();q;q--){
        int a=rd(),b=rd();
        swap(p[a],p[b]);
        for(int i:{a-1,a,b-1,b}) change(i);
        answer();
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
