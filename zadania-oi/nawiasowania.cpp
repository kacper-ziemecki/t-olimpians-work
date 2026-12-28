// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W obu kolejnosciach pierwszy nawias otwiera, ostatni zamyka, a reszte dzielimy na pary (2,3), (4,5), ...
//    Gdy w kazdej parze nawiasy sa rozne, nawiasowanie jest poprawne.
// 2. Pary obu kolejnosci (skojarzenia M0 i M1) tworza graf sciezek i cykli. Cykle sa parzyste, wiec problemem moga byc tylko sciezki,
//    ktorych konce to pierwsze i ostatnie karty. Zle jest jedynie wtedy, gdy karta 1 laczy sie z karta p_n (sciezka A),
//    a karta p_1 z karta n (sciezka B).
// 3. Wtedy niektore pary musza miec rowne nawiasy: para '((' wczesniej, a para '))' pozniej w tej samej kolejnosci.
// 4. Parzystosc wymusza znaki: psujaca para w A to '))' w M0 albo '((' w M1, a w B odwrotnie. Gdy A i B nie pasuja bezposrednio,
//    posrednikiem moze byc cykl: psujemy w nim jedna pare jak w B i jedna jak w A.
// 5. Ze skladowej X mozna wiec przejsc do Y, gdy min M0(Y) < max M0(X) lub max M1(Y) > min M1(X). BFS od A do B pamieta tylko
//    najwieksze max M0 i najmniejsze min M1 wsrod odwiedzonych, a skladowe bierze z list posortowanych.
// 6. Znaleziona droga wskazuje zepsute pary; potem rozpisujemy nawiasy wzdluz skladowych.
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

const int N=1000005;
int n,p[N],inv[N],comp[N],s[N];
bool brk[2][N];                              // czy para karty jest zepsuta (rowne nawiasy)

// partner karty v w kolejnosci t albo -1
int mate(int t,int v){
    int i=t ? inv[v] : v;
    if(i==0 || i==n-1) return -1;
    i+=i&1 ? 1 : -1;
    return t ? p[i] : i;
}
int place(int t,int v){ return ((t ? inv[v] : v)+1)/2; }

// rozpisuje nawiasy od karty v z nawiasem c, zaczynajac od pary w kolejnosci t
void color(int v,int t,int c){
    while(v>=0 && !s[v]){
        s[v]=c;
        if(!brk[t][v]) c=-c;
        v=mate(t,v);
        t^=1;
    }
}

struct C{ pii lo0,hi0,lo1,hi1; };            // skrajne pary skladowej: (miejsce, karta)

void solve(){
    n=rd();
    for(int i=0;i<n;i++) p[i]=rd()-1, inv[p[i]]=i, comp[i]=-1;
    vector<C> c;
    auto walk=[&](int v,int t){
        C x={{INT_MAX,-1},{-1,-1},{INT_MAX,-1},{-1,-1}};
        int last=v;
        while(v>=0 && comp[v]<0){
            comp[v]=c.size();
            if(mate(0,v)>=0) x.lo0=min(x.lo0,{place(0,v),v}), x.hi0=max(x.hi0,{place(0,v),v});
            if(mate(1,v)>=0) x.lo1=min(x.lo1,{place(1,v),v}), x.hi1=max(x.hi1,{place(1,v),v});
            last=v;
            v=mate(t,v);
            t^=1;
        }
        c.pb(x);
        return last;
    };
    bool bad=walk(0,1)==p[n-1];
    if(comp[p[0]]<0) walk(p[0],0);
    for(int v=0;v<n;v++) if(comp[v]<0) walk(v,0);

    vector<array<int,3>> first;              // poczatki rozpisywania cykli z zepsutymi parami
    if(bad){
        // skladowe w kolejnosci rosnacego lo0 oraz malejacego hi1
        int k=c.size();
        vector<int> A,B;
        for(int i=0;i<n;i++) if(c[comp[i]].lo0.second==i) A.pb(comp[i]);
        for(int i=n-1;i>=0;i--) if(c[comp[p[i]]].hi1.second==p[i]) B.pb(comp[p[i]]);
        vector<array<int,4>> from(k,{-1,0,0,0}); // poprzednik, kolejnosc, karta poprzednika, karta tutaj
        from[0][0]=0;
        int r=0,l=0;                         // skladowe z najwiekszym hi0 i najmniejszym lo1
        size_t i=0,j=0;
        auto add=[&](int x,array<int,4> f){
            if(from[x][0]>=0) return;
            from[x]=f;
            if(c[x].hi0.first>c[r].hi0.first) r=x;
            if(c[x].lo1.first<c[l].lo1.first) l=x;
        };
        while(from[1][0]<0){
            if(i<A.size() && c[A[i]].lo0.first<c[r].hi0.first){
                int x=A[i++];
                add(x,{r,0,c[r].hi0.second,c[x].lo0.second});
            }else if(j<B.size() && c[B[j]].hi1.first>c[l].lo1.first){
                int x=B[j++];
                add(x,{l,1,c[l].lo1.second,c[x].hi1.second});
            }else{
                cout << "NIE" << endl;
                return;
            }
        }
        for(int x=1;x;x=from[x][0]){
            auto [q,t,a,b]=from[x];
            for(int v:{a,b}) brk[t][v]=brk[t][mate(t,v)]=true;
            if(x>1) first.pb({b,t,t ? -1 : 1});
        }
    }
    color(0,1,1);
    color(p[0],0,1);
    color(n-1,1,-1);
    color(p[n-1],0,-1);
    for(auto [v,t,x]:first) color(v,t,x);
    for(int v=0;v<n;v++) color(v,0,1);
    string res(n,'(');
    for(int v=0;v<n;v++) if(s[v]<0) res[v]=')';
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
