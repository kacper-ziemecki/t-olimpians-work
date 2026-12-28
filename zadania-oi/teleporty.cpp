// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Droga z 1 do 2 musi miec co najmniej 5 teleportow (4*60 < 250 minut).
// 2. Planety dzielimy na warstwy: {1}, A, X, Y, B, {2}. Mozna polaczyc wszystko w warstwie i miedzy sasiednimi
//    warstwami, wtedy odleglosc 1-2 wynosi dokladnie 5.
// 3. Przymusowo: A = sasiedzi 1, X zawiera sasiadow A, B = sasiedzi 2, Y zawiera sasiadow B.
// 4. Pozostale planety sa najlepsze w X albo Y: kazda laczy sie z X, Y i jeszcze z A albo z B.
//    Wszystkie idac do warstwy przy wiekszym ze zbiorow A, B.
// 5. Wynik = liczba dozwolonych polaczen - m.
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

// szybkie wczytywanie nieujemnych liczb calkowitych
template<class T=int> T rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    T x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

void solve(){
    int n=rd(),m=rd();
    vector<pii> e(m);
    for(auto& a:e) a.first=rd(), a.second=rd();
    vector<int> layer(n+1,-1);
    layer[1]=0;
    layer[2]=5;
    // nowe planety sasiadujace z warstwa from dostaja numer to
    auto spread=[&](int from,int to){
        for(auto& a:e){
            if(layer[a.first]==from && layer[a.second]<0) layer[a.second]=to;
            if(layer[a.second]==from && layer[a.first]<0) layer[a.first]=to;
        }
    };
    spread(0,1);
    spread(5,4);
    spread(1,2);
    spread(4,3);
    ll s[6]={},rest=0,res=-m;
    for(int i=1;i<=n;i++) (layer[i]<0 ? rest : s[layer[i]])++;
    s[s[1]>=s[4] ? 2 : 3]+=rest;
    for(int i=0;i<6;i++){
        res+=s[i]*(s[i]-1)/2;
        if(i<5) res+=s[i]*s[i+1];
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
