// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Komnaty to wierzcholki grafu, a wynik to dlugosc najkrotszej sciezki (BFS) omijajacej
//    komnaty z niebezpiecznym miejscem.
// 2. Sasiedzi stykajacy sie pionowym bokiem: jeden konczy sie na prostej x, drugi sie na niej
//    zaczyna. Obie listy sortujemy po (x,y) i scalamy dwoma wskaznikami. Poziomo tak samo.
//    Krawedzi jest O(n).
// 3. Komnaty zawierajace punkty znajdujemy zamiatajac po x: aktywne komnaty dziela pionowa
//    prosta na odcinki, wiec szukamy aktywnej komnaty o najwiekszym y1 mniejszym niz y.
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

const int N=1000005;
int c[4][N]; // x1,y1,x2,y2
bool bad[N];
vector<pii> e;

// indeksy komnat uporzadkowane po (c[a],c[b])
vector<int> order(int n,int a,int b){
    vector<pair<ll,int>> t(n);
    for(int i=0;i<n;i++) t[i]={(ll)c[a][i]<<30|c[b][i],i};
    sort(t.begin(),t.end());
    vector<int> o(n);
    for(int i=0;i<n;i++) o[i]=t[i].second;
    return o;
}

// laczy komnaty konczace sie na prostej z zaczynajacymi sie na niej (a: os, b: druga os)
void join(const vector<int> &en,const vector<int> &st,int a,int b){
    size_t i=0,j=0;
    while(i<en.size() && j<st.size()){
        int u=en[i],v=st[j],x=c[a+2][u],y=c[a][v];
        if(x!=y){ x<y ? i++ : j++; continue; }
        if(max(c[b][u],c[b][v])<min(c[b+2][u],c[b+2][v])) e.pb({u,v});
        c[b+2][u]<c[b+2][v] ? i++ : j++;
    }
}

void solve(){
    rd(); rd(); // wymiary mapy nie sa potrzebne
    int n=rd(),m=rd();
    vector<array<int,3>> pts(m+2); // x,y,numer (0 = start, 1 = skarb, reszta niebezpieczna)
    for(int i=0;i<2;i++) pts[i][0]=rd(), pts[i][1]=rd(), pts[i][2]=i;
    for(int i=0;i<n;i++){
        for(int j=0;j<4;j++) c[j][i]=rd();
        if(c[0][i]>c[2][i]) swap(c[0][i],c[2][i]);
        if(c[1][i]>c[3][i]) swap(c[1][i],c[3][i]);
    }
    for(int i=2;i<m+2;i++) pts[i][0]=rd(), pts[i][1]=rd(), pts[i][2]=i;
    join(order(n,3,0),order(n,1,0),1,0);
    vector<int> en=order(n,2,1),st=order(n,0,1);
    join(en,st,0,1);

    // zamiatanie: y1 aktywnej komnaty -> jej numer
    int from=0,to=0,i=0,j=0;
    sort(pts.begin(),pts.end());
    map<int,int> act;
    for(auto &p:pts){
        while(i<n || j<n){
            int xe=i<n ? c[2][en[i]] : INT_MAX;
            int xs=j<n ? c[0][st[j]] : INT_MAX;
            if(min(xe,xs)>=p[0]) break;
            if(xe<=xs) act.erase(c[1][en[i++]]);
            else act[c[1][st[j]]]=st[j], j++;
        }
        int v=prev(act.lower_bound(p[1]))->second;
        if(p[2]==0) from=v;
        else if(p[2]==1) to=v;
        else bad[v]=true;
    }

    // listy sasiedztwa w jednej tablicy i BFS
    vector<int> s(n+2),g(2*e.size()),d(n),q={from};
    for(auto &x:e) s[x.first+2]++, s[x.second+2]++;
    for(int v=2;v<=n+1;v++) s[v]+=s[v-1];
    for(auto &x:e) g[s[x.first+1]++]=x.second, g[s[x.second+1]++]=x.first;
    d[from]=1;
    for(size_t h=0;h<q.size();h++){
        int v=q[h];
        for(int t=s[v];t<s[v+1];t++)
            if(!d[g[t]] && !bad[g[t]]) d[g[t]]=d[v]+1, q.pb(g[t]);
    }
    cout<<d[to]<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
