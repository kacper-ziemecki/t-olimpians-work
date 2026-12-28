// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ciag co dwa wyrazy rosnie ponad dwukrotnie, wiec juz okolo 56 wyrazow przekracza 10^9.
//    Wszystkie roznice tych pierwszych M wyrazow (M parzyste) liczymy bezposrednio.
// 2. Dalej roznice nie wieksze niz 10^9 daja tylko pary (M+2t, M+2t-1), rowne r: kolejnym
//    najmniejszym liczbom, ktore nie sa jeszcze roznicami.
// 3. Jesli x nie jest roznica malych wyrazow, to jest t-ta liczba spoza zbioru malych roznic,
//    gdzie t = x - (liczba malych roznic <= x), a odpowiedz to (M+2t, M+2t-1).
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

void solve(){
    vector<ll> a={0,1,2};
    map<ll,pii> dif;
    dif[1]={2,1};
    ll r=1;
    while(a.back()<=1000000000 || a.size()%2==0){
        int n=a.size();
        ll x=2*a.back();
        if(n%2==0){
            while(dif.count(r)) r++;
            x=a.back()+r;
        }
        for(int i=1;i<n;i++) dif[x-a[i]]={n,i};
        a.pb(x);
    }
    int m=a.size()-1;
    vector<pair<ll,pii>> d(dif.begin(),dif.end());
    int q=rd();
    while(q--){
        ll x=rd();
        int c=lower_bound(d.begin(),d.end(),make_pair(x+1,pii(0,0)))-d.begin(); // ile roznic <= x
        if(c && d[c-1].first==x) cout<<d[c-1].second.first<<' '<<d[c-1].second.second<<endl;
        else cout<<m+2*(x-c)<<' '<<m+2*(x-c)-1<<endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
