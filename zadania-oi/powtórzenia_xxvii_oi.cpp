// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wynik na fragmencie to suma po kolorach (najdluzszy blok tego koloru - 1); tyle jest roznych powtorzen danego koloru.
// 2. Fragment to dwa uciete bloki na koncach i pelne bloki L..R w srodku. Bloki srodkowe liczymy strukture trwala:
//    para (kolor, dlugosc) jest liczona w L..R, gdy jej ostatnie wystapienie wsrod blokow <= R ma numer >= L.
// 3. Dokladajac blok dlugosci d, przejmujemy dlugosci 2..d jego koloru; stos grup (dlugosc, numer bloku) daje amortyzowane O(1) zmian.
// 4. Zmiany robimy w trwalym drzewie przedzialowym (wersja dla kazdego R), zapytanie to suma na sufiksie od L.
// 5. Bloki uciete poprawiaja wynik dla najwyzej dwoch kolorow: potrzebne jest maksimum dlugosci bloku koloru na L..R (tablice rzadkie po listach blokow koloru).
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

const int MX=9000000;
static int lc[MX],rc[MX],sm[MX],sz=1;               // trwale drzewo przedzialowe
static int B;                                       // liczba blokow
static vector<int> st,en,col,id,ver;
static vector<vector<int>> lst;                     // numery blokow kazdego koloru
static vector<vector<vector<int>>> sp;              // tablice rzadkie dlugosci blokow

static int upd(int t,int a,int b,int i,int v){
    int x=sz++;
    lc[x]=lc[t], rc[x]=rc[t], sm[x]=sm[t]+v;
    if(a==b) return x;
    int m=(a+b)/2;
    if(i<=m) lc[x]=upd(lc[t],a,m,i,v);
    else rc[x]=upd(rc[t],m+1,b,i,v);
    return x;
}

// suma na pozycjach >= l
static int suf(int t,int l){
    int a=0,b=B-1,r=0;
    while(t && a<b){
        int m=(a+b)/2;
        if(l<=m) r+=sm[rc[t]], t=lc[t], b=m;
        else t=rc[t], a=m+1;
    }
    return r+sm[t];
}

void inicjuj(int n,vector<int> t){
    vector<int> v=t;
    sort(v.begin(),v.end());
    v.erase(unique(v.begin(),v.end()),v.end());
    lst.resize(v.size());
    id.resize(n);
    for(int i=0;i<n;i++){
        if(!i || t[i]!=t[i-1]){
            st.pb(i);
            en.pb(i);
            col.pb(lower_bound(v.begin(),v.end(),t[i])-v.begin());
            lst[col.back()].pb(st.size()-1);
        }
        id[i]=st.size()-1;
        en.back()=i;
    }
    B=st.size();
    ver.resize(B);
    vector<vector<pii>> stk(v.size());       // grupy (dlugosc, numer bloku), dlugosci maleja w gore stosu
    int r=0;
    for(int i=0;i<B;i++){
        int d=en[i]-st[i]+1;
        auto &s=stk[col[i]];
        int prv=1;                           // dlugosci do prv sa juz przejete
        while(!s.empty() && s.back().first<=d){
            r=upd(r,0,B-1,s.back().second,prv-s.back().first);
            prv=s.back().first;
            s.pop_back();
        }
        if(!s.empty() && prv<d) r=upd(r,0,B-1,s.back().second,prv-d);
        if(d>1){
            r=upd(r,0,B-1,i,d-1);
            s.pb({d,i});
        }
        ver[i]=r;
    }
    sp.resize(v.size());
    for(size_t c=0;c<v.size();c++){
        int k=lst[c].size();
        vector<int> a(k);
        for(int i=0;i<k;i++) a[i]=en[lst[c][i]]-st[lst[c][i]]+1;
        sp[c].pb(a);
        for(int j=1;(1<<j)<=k;j++){
            vector<int> b(k-(1<<j)+1);
            for(size_t i=0;i<b.size();i++) b[i]=max(sp[c][j-1][i],sp[c][j-1][i+(1<<(j-1))]);
            sp[c].pb(b);
        }
    }
}

// najdluzszy blok koloru c wsrod blokow L..R (co najmniej 1)
static int mx(int c,int L,int R){
    auto &a=lst[c];
    int l=lower_bound(a.begin(),a.end(),L)-a.begin(),r=upper_bound(a.begin(),a.end(),R)-a.begin();
    if(l>=r) return 1;
    int j=31-__builtin_clz(r-l);
    return max(sp[c][j][l],sp[c][j][r-(1<<j)]);
}

int ile_powtorzen(int a,int b){
    int x=id[a],y=id[b];
    if(x==y) return b-a;
    int p=en[x]-a+1,s=b-st[y]+1,L=x+1,R=y-1,res=0;
    if(L<=R) res=suf(ver[R],L);
    if(col[x]==col[y]) p=max(p,s);
    else res+=max(0,s-mx(col[y],L,R));
    return res+max(0,p-mx(col[x],L,R));
}
