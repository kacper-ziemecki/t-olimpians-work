// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Idziemy po kolumnach od lewej. Stan na granicy kolumn: dla kazdego wiersza, ktorym waz przechodzi dalej,
//    numer pola po prawej stronie i to, czy numery w prawo rosna, czy maleja.
// 2. W kolumnie wybieramy, ktore sasiednie pola laczymy pionowo. Numery wychodza wtedy jednoznacznie, chyba ze powstaje
//    nowy zawijas (oba konce ida w prawo) - wtedy sprawdzamy wszystkie mozliwe numery.
// 3. Przy 1 przejsciu numer jest wyznaczony przez liczbe pol z lewej, przy 2 przejsciach jeden numer wyznacza drugi.
//    Takich stanow jest O(n^2) i kazdy odwiedzamy raz.
// 4. Przy 3 przejsciach wszystkie trzy wiersze ida prosto, az dwa kolejne numerami fragmenty sie spotkaja
//    albo waz sie skonczy. To miejsce jest wyznaczone, wiec przeskakujemy tam od razu.
// 5. Zgodnosc prostego odcinka z danymi sprawdzamy w O(1): dla kazdego pola wiemy, jak daleko w lewo
//    znane liczby pasuja do tego samego ciagu (osobno rosnacego i malejacego).
// 6. Obcinanie: numery lezace po lewej stronie granicy tworza najwyzej 3 przedzialy o lacznej dlugosci 3j. Znane liczby z tych przedzialow
//    musza lezec po lewej, a pozostale po prawej - sprawdzamy to minimum i maksimum kolumny (tablica rzadka).
// 7. Nowy zawijas idzie prosto az do polaczenia albo konca weza. Jesli po drodze jest znana liczba, to wyznacza ona
//    numer zawijasa. Inaczej odcinek jest krotki, wiec sprawdzamy tylko numery blisko glownego przejscia i konca.
// 8. Z pola o numerze x trzeba zdazyc dojsc do najblizszych znanych liczb v<x i w>x: odleglosc pol nie moze
//    przekraczac roznicy numerow. To bardzo mocno obcina stany.
// 9. Parzystosc numeru zalezy tylko od koloru pola na szachownicy, wiec polowe numerow odrzucamy od razu.
// 10. Gdy nie ma zadnej znanej liczby, wpisujemy 1 w rogu. To ustala parzystosc i szybko prowadzi do wyniku.
// 11. Plansze mozna odbic w poziomie i numerowac weza od konca. Kolejnosc przegladania bywa pechowa, wiec probujemy
//    4 wariantow na zmiane, za kazdym razem z wiekszym limitem odwiedzonych stanow.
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

struct S{ int x[3],d[3]; };  // numer pola po prawej (0 - brak przejscia) i kierunek numeracji (+1/-1)

int n,T,in[3][1005],a[3][1005],res[3][1005];
int nxt_[3][1005],last_[3][1005],from_[2][3][1005];  // nastepne/ostatnie znane pole, poczatek zgodnego fragmentu
int lft[12][3005],rgt[12][3005];         // najmniejsza i najwieksza kolumna znanych liczb z przedzialu 2^k numerow
int par=-1;                              // parzystosc sumy numer+wiersz+kolumna
int low[3005],high[3005],row_[3005];       // najblizsza znana liczba <=x i >=x, wiersz znanej liczby
bitset<1001*3002*18> seen;
int cnt,lim;                             // liczba odwiedzonych stanow i jej limit

bool go(int j,S s);
bool run(int j,const S& s,int v,int p,int* cur,S nx);

bool fits(int r,int c,int x){
    if(x<1 || x>T || (par>=0 && (x+r+c)%2!=par) || (a[r][c] && a[r][c]!=x)) return false;
    // z pola (r,c) trzeba zdazyc dojsc do pol z najblizszymi znanymi numerami
    int v=low[x],w=high[x];
    return (!v || abs(r-row_[v])+abs(c-rgt[0][v])<=x-v) && (w>T || abs(r-row_[w])+abs(c-rgt[0][w])<=w-x);
}
// czy znane liczby z przedzialu [l,r] leza w kolumnach <j (left) albo >=j
bool side(int l,int r,int j,bool left){
    if(l>r) return true;
    int k=__lg(r-l+1),p=r-(1<<k)+1;
    return left ? max(rgt[k][l],rgt[k][p])<j : min(lft[k][l],lft[k][p])>=j;
}
// czy przejscia maja na zmiane kierunki, z lewej jest dokladnie 3j numerow, a znane liczby sa po wlasciwych stronach
bool sides(int j,const S& s){
    pair<int,bool> b[4];  // ostatni numer przed przejsciem granicy i czy lezy po lewej
    int m=0,l=1,sum=0;
    for(int r=0;r<3;r++) if(s.x[r]) b[m++]={s.x[r]-(s.d[r]>0),s.d[r]>0};
    sort(b,b+m);
    b[m]={T,!b[m-1].second};
    for(int i=0;i<=m;i++){
        auto [r,left]=b[i];
        if(i && left==b[i-1].second) return false;
        if(left) sum+=r-l+1;
        if(!side(l,r,j,left)) return false;
        l=r+1;
    }
    return sum==3*j;
}

// czy w wierszu r od kolumny j mozna wpisac k liczb: x, x+d, x+2d, ...
bool straight(int r,int j,int k,int x,int d){
    int p=k ? last_[r][j+k-1] : -1;
    return p<j || (a[r][p]==x+d*(p-j) && from_[d>0][r][p]<=j);
}
bool column(int j,const S& s){
    int cur[3];
    for(int v=0;v<4;v++) if(run(j,s,v,0,cur,S())) return true;
    return false;
}
// kolumny 0..j-1 gotowe, s opisuje przejscia do kolumny j
bool go(int j,S s){
    if(++cnt>lim) throw 0;  // za dlugo - przerywamy cala probe
    int k=0;
    for(int x:s.x) k+=x>0;
    if(j==n) return !k;
    if((j && !k) || (k && !sides(j,s))) return false;
    if(k==1 || k==2){
        int up=3,down=3;
        for(int r=0;r<3;r++) if(s.x[r]) (s.d[r]>0 ? up : down)=r;
        // numer stanu; przy jednym przejsciu liczba jest wyznaczona, wystarczy wiersz i kierunek
        int key=k==2 ? ((j*9+up*3+down)*3001+s.x[down])*2+(s.x[up]>s.x[down])
                     : 1001*9*3001*2+j*6+(up<3 ? up : 3+down);
        if(seen[key]) return false;
        seen[key]=1;
    }
    if(k<3) return column(j,s);
    // trzy proste odcinki: skok do kolumny, w ktorej dwa sie lacza albo waz sie konczy
    int o[3]={0,1,2};
    sort(o,o+3,[&](int p,int q){ return s.x[p]<s.x[q]; });
    if(s.d[o[0]]==s.d[o[1]] || s.d[o[1]]==s.d[o[2]]) return false;
    bool up=s.d[o[0]]>0;
    int x=s.x[o[up ? 0 : 1]],y=s.x[o[up ? 1 : 2]];
    k=up ? T-s.x[o[2]] : s.x[o[0]]-1;
    if((y-x)%2) k=min(k,(y-x-1)/2);
    if(j+k>=n) return false;
    S t=s;
    for(int r=0;r<3;r++){
        if(!straight(r,j,k,s.x[r],s.d[r])) return false;
        t.x[r]+=k*s.d[r];
    }
    if(!column(j+k,t)) return false;
    for(int r=0;r<3;r++) for(int i=0;i<k;i++) res[r][j+i]=s.x[r]+i*s.d[r];
    return true;
}
// wypelnia kolumne j od wiersza p; bity v mowia, ktore sasiednie pola sa polaczone pionowo
bool run(int j,const S& s,int v,int p,int* cur,S nx){
    if(p==3){
        if(!go(j+1,nx)) return false;
        for(int r=0;r<3;r++) res[r][j]=cur[r];
        return true;
    }
    int q=p;
    while(q<2 && v>>q&1) q++;
    int len=q-p+1;
    if(len==3 && s.x[1]) return false;
    // wpisuje liczby x, x+d, ... od wiersza b do e
    auto put=[&](int b,int e,int x,int d){
        for(int r=b;;r+=e>=b ? 1 : -1,x+=d){
            if(!fits(r,j,x)) return false;
            cur[r]=x;
            if(r==e) return true;
        }
    };
    auto rest=[&](){ return run(j,s,v,q+1,cur,nx); };
    if(s.x[p] || s.x[q]){
        int b=s.x[p] ? p : q,e=p+q-b,d=s.d[b],y=s.x[b]+d*(len-1);
        if(!put(b,e,s.x[b],d)) return false;
        if(len>1 && s.x[e]){
            if(s.x[e]!=y || s.d[e]!=-d) return false;
        }
        else if(y+d>=1 && y+d<=T) nx.x[e]=y+d, nx.d[e]=d;
        return rest();
    }
    if(len==T) return put(0,2,1,1) ? rest() : put(2,0,1,1) && rest();
    for(int b:{p,q}){
        int e=p+q-b;
        // koniec weza w wierszu b
        for(int d:{1,-1}){
            int x=d>0 ? 1 : T;
            if(!put(b,e,x,d)) continue;
            nx.x[b]=0;
            nx.x[e]=x+d*len, nx.d[e]=d;
            if(rest()) return true;
        }
        if(len==1) break;
        // nowy zawijas, oba konce ida w prawo
        auto bend=[&](int x){
            if(x<2 || x+len>T || !put(b,e,x,1)) return false;
            nx.x[b]=x-1, nx.d[b]=-1;
            nx.x[e]=x+len, nx.d[e]=1;
            return rest();
        };
        int m=0;
        while(m<3 && !s.x[m]) m++;
        if(m==3){  // jestesmy w pierwszej kolumnie
            for(int x=2;x+len<=T;x++) if(bend(x)) return true;
            continue;
        }
        int d=s.d[m],y=s.x[m]+d;
        if(y<1 || y>T) break;
        // numery wyznaczone przez najblizsze znane liczby w obu wierszach
        int cb=nxt_[b][j+1],ce=nxt_[e][j+1],D=min(cb,ce)-j+2;
        if(cb<n && bend(a[b][cb]+cb-j)) return true;
        if(ce<n && bend(a[e][ce]-ce+j+1-len)) return true;
        // krotkie odcinki: do polaczenia z glownym przejsciem albo do konca weza
        int l1=d>0 ? y+1 : 2,r1=d>0 ? y+2*D : D+2;
        int l2=d>0 ? T-len-D : y-2*D-len,r2=d>0 ? T-len : y-len;
        l2=max(l2,r1+1);
        for(int x=max(l1,2);x<=min(r1,T);x++) if(bend(x)) return true;
        for(int x=l2;x<=r2;x++) if(bend(x)) return true;
    }
    return false;
}

// wariant v: bit 0 - odbicie planszy, bit 1 - numeracja od konca
bool attempt(int v,int limit){
    cnt=0, lim=limit;
    seen.reset();
    for(int x=1;x<=T;x++) lft[0][x]=n, rgt[0][x]=-1;
    par=T%2 ? 1 : -1;
    for(int r=0;r<3;r++){
        int p=-1;
        for(int c=0;c<n;c++){
            int x=in[r][v&1 ? n-1-c : c];
            if(x && v>>1) x=T+1-x;
            a[r][c]=x;
            if(x){
                lft[0][x]=rgt[0][x]=c, row_[x]=r;
                par=(x+r+c)%2;
                for(int i=0;i<2;i++){
                    int d=i ? 1 : -1;
                    from_[i][r][c]=p>=0 && x-a[r][p]==d*(c-p) ? from_[i][r][p] : p+1;
                }
                p=c;
            }
            last_[r][c]=p;
        }
        nxt_[r][n]=n;
        for(int c=n-1;c>=0;c--) nxt_[r][c]=a[r][c] ? c : nxt_[r][c+1];
    }
    low[0]=0, high[T+1]=T+1;
    for(int x=1;x<=T;x++) low[x]=rgt[0][x]<0 ? low[x-1] : x;
    for(int x=T;x>=1;x--) high[x]=rgt[0][x]<0 ? high[x+1] : x;
    for(int k=1;k<12;k++) for(int x=1;x+(1<<k)<=T+1;x++){
        int y=x+(1<<(k-1));
        lft[k][x]=min(lft[k-1][x],lft[k-1][y]);
        rgt[k][x]=max(rgt[k-1][x],rgt[k-1][y]);
    }
    try{ go(0,S()); }
    catch(int){ return false; }
    for(int r=0;r<3;r++) for(int c=0;c<n;c++){
        int x=res[r][v&1 ? n-1-c : c];
        cout<<(v>>1 ? T+1-x : x)<<(c+1<n ? ' ' : '\n');
    }
    return true;
}

void solve(){
    cin>>n;
    T=3*n;
    bool any=false;
    for(auto& r:in) for(int c=0;c<n;c++) cin>>r[c], any|=r[c]>0;
    if(!any) in[0][0]=1;  // bez znanych liczb mozemy zaczac w rogu
    for(int limit=300000;;limit=min(limit,100000000)*5)
        for(int v=0;v<4;v++) if(attempt(v,limit)) return;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
