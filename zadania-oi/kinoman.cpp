// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przesuwamy prawy koniec karnetu. Dla filmu f liczy sie poczatek L, jesli przedostatni seans filmu jest przed L,
//    a ostatni nie wczesniej niz L.
// 2. Stawiamy +w na ostatnim seansie i -w na przedostatnim (wczesniejsze 0). Wtedy wynik dla poczatku L to suma
//    od L do konca, wiec szukamy najwiekszej sumy sufiksu.
// 3. Drzewo przedzialowe trzyma sume i najwieksza sume sufiksu. Kazdy dzien zmienia najwyzej 3 pola. O(n log n).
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

const int N=1<<20;
ll sum_[2*N],best[2*N];  // suma i najwieksza suma sufiksu (byc moze pustego)
int f[1000005],w_[1000005],last_[1000005],prv[1000005];

void put(int p,int x){
    p+=N;
    sum_[p]=x, best[p]=max(x,0);
    for(p/=2;p;p/=2){
        sum_[p]=sum_[2*p]+sum_[2*p+1];
        best[p]=max(best[2*p+1],best[2*p]+sum_[2*p+1]);
    }
}

void solve(){
    int n=rd(),m=rd();
    for(int i=1;i<=n;i++) f[i]=rd();
    for(int i=1;i<=m;i++) w_[i]=rd();
    ll res=0;
    for(int i=1;i<=n;i++){
        int x=f[i],p=last_[x];
        prv[i]=p;
        if(p){
            if(prv[p]) put(prv[p],0);
            put(p,-w_[x]);
        }
        put(i,w_[x]);
        last_[x]=i;
        res=max(res,best[1]);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
