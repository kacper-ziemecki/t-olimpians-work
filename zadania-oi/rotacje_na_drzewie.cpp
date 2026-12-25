// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zamiana galezi w rozgalezieniu wplywa tylko na inwersje miedzy lewym i prawym poddrzewem, wiec kazde
//    rozgalezienie optymalizujemy osobno: wybieramy mniejsza z dwoch liczb inwersji.
// 2. Dla kazdego poddrzewa trzymamy drzewo przedzialowe po numerach lisci i laczymy je parami. W kazdym wspolnym
//    wezle liczymy pary (wieksze z A, mniejsze z B) i odwrotnie. Razem O(n log n).
// 3. Przy laczeniu jeden wezel z pary sie zwalnia i uzywamy go ponownie. Gdy najpierw liczymy wieksze
//    poddrzewo, naraz istnieje tylko O(n) wezlow.
// 4. Opis drzewa to kolejnosc preorder: lewe poddrzewo wezla i zaczyna sie w i+1, a prawe w i+1+rozmiar lewego.
//    Glebokosc moze byc duza, wiec uzywamy wlasnego stosu.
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

struct Node{ int l,r,cnt; };
vector<Node> t;
vector<int> freeList;
int used=0;
ll inv1,inv2;

int newNode(){
    int x;
    if(freeList.empty()) x=++used;
    else x=freeList.back(), freeList.pop_back();
    t[x]={0,0,1};
    return x;
}

// drzewo z jednym lisciem p
int single(int n,int p){
    int root=newNode(),x=root,l=1,r=n;
    while(l<r){
        int m=(l+r)/2,y=newNode();
        if(p<=m) t[x].l=y, r=m;
        else t[x].r=y, l=m+1;
        x=y;
    }
    return root;
}

// dolacza drzewo b do a i zlicza inwersje miedzy nimi dla obu kolejnosci
int join(int a,int b){
    if(!a || !b) return a+b;
    inv1+=(ll)t[t[a].r].cnt*t[t[b].l].cnt;
    inv2+=(ll)t[t[a].l].cnt*t[t[b].r].cnt;
    t[a].cnt+=t[b].cnt;
    t[a].l=join(t[a].l,t[b].l);
    t[a].r=join(t[a].r,t[b].r);
    freeList.pb(b);
    return a;
}

void solve(){
    int n=rd(),k=2*n-1;
    vector<int> v(k),sz(k,1);
    for(int& x:v) x=rd();
    for(int i=k-1;i>=0;i--) if(!v[i]){
        int r=i+1+sz[i+1];
        sz[i]=1+sz[i+1]+sz[r];
    }
    t.resize(6*n+100);
    vector<int> st={0},roots;
    ll res=0;
    while(!st.empty()){
        int x=st.back();
        st.pop_back();
        if(x<0){                          // oba poddrzewa sa gotowe
            int b=roots.back();
            roots.pop_back();
            inv1=inv2=0;
            roots.back()=join(roots.back(),b);
            res+=min(inv1,inv2);
        }
        else if(v[x]) roots.pb(single(n,v[x]));
        else{
            int l=x+1,r=l+sz[l];
            if(sz[l]>sz[r]) swap(l,r);
            st.pb(-1);
            st.pb(l);
            st.pb(r);              // wieksze poddrzewo liczymy najpierw
        }
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
