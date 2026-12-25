// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla kazdego koloru trzymamy zbior pozycji. Operacja: odetnij p najmniejszych pozycji koloru a i scal je z kolorem b.
// 2. Zbiory trzymamy w drzewach przedzialowych bez pustych wezlow. Odciecie tworzy O(log n) wezlow, a scalanie
//    kasuje jeden wezel na kazdy krok, wiec wszystkie scalenia razem kosztuja O((n+m) log n).
// 3. Lisc trzyma maske 64 pozycji - drzewa sa plytkie i mieszcza sie w pamieci podrecznej.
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

const int D=14;                              // 2^14 lisci po 64 pozycje
struct node{
    int l,r,c;
    ull m;
};
vector<node> t(1);
vector<int> fre;                             // wezly do ponownego uzycia

int make(){
    if(fre.empty()){
        t.pb({0,0,0,0});
        return (int)t.size()-1;
    }
    int v=fre.back();
    fre.pop_back();
    t[v]={0,0,0,0};
    return v;
}

// scal drzewa a i b na glebokosci d
int join(int a,int b,int d){
    if(!a || !b) return a+b;
    t[a].c+=t[b].c;
    if(d==D) t[a].m|=t[b].m;
    else{
        int x=join(t[a].l,t[b].l,d+1),y=join(t[a].r,t[b].r,d+1);
        t[a].l=x;
        t[a].r=y;
    }
    fre.pb(b);
    return a;
}

// odetnij p pierwszych elementow z v (0 < p < licznosc) i zwroc je jako nowe drzewo
int cut(int v,int p,int d){
    int u=make();
    t[u].c=p;
    t[v].c-=p;
    if(d==D){
        ull rest=t[v].m;
        while(p--) rest&=rest-1;
        t[u].m=t[v].m^rest;
        t[v].m=rest;
        return u;
    }
    int L=t[v].l,c=t[L].c;
    if(p>=c){
        t[u].l=L;
        t[v].l=0;
        p-=c;
        if(p){                               // prawe dziecko zostaje niepuste, bo p < licznosc
            int x=cut(t[v].r,p,d+1);
            t[u].r=x;
        }
    }
    else{
        int x=cut(L,p,d+1);
        t[u].l=x;
    }
    return u;
}

void put(int &v,int i,int d){
    if(!v){
        int x=make();
        v=x;
    }
    t[v].c++;
    if(d==D){
        t[v].m|=1ULL<<(i&63);
        return;
    }
    bool right=i>>(6+D-1-d)&1;
    int x=right?t[v].r:t[v].l;
    int v0=v;
    put(x,i,d+1);
    (right?t[v0].r:t[v0].l)=x;
}

void get(int v,int i,int d,char c,string &s){
    if(!v) return;
    if(d==D){
        for(ull m=t[v].m;m;m&=m-1) s[i*64+__builtin_ctzll(m)]=c;
        return;
    }
    get(t[v].l,2*i,d+1,c,s);
    get(t[v].r,2*i+1,d+1,c,s);
}

void solve(){
    t.reserve(1<<19);
    int n,m;
    cin >> n >> m;
    string s;
    cin >> s;
    int root[5]={};
    for(int i=0;i<n;i++) put(root[s[i]-'a'],i,0);
    while(m--){
        int p;
        char x,y;
        cin >> p >> x >> y;
        int &a=root[x-'a'],&b=root[y-'a'];
        int u;
        if(p==t[a].c){
            u=a;
            a=0;
        }
        else u=cut(a,p,0);
        b=join(b,u,0);
    }
    for(int c=0;c<5;c++) get(root[c],0,0,'a'+c,s);
    cout << s << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
