// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wynik jest wielokrotnoscia 1/2, wiec podwajamy wspolrzedne i szukamy binarnie calkowitej odleglosci D.
// 2. Przy ustalonym D pamietamy luki, czyli przedzialy pozycji, w ktorych Bajtazar byc nie moze. Z czasem kazda luka
//    kurczy sie z obu stron z predkoscia 1, a meteor (t,x) dodaje luke (x-D, x+D). Lewa i prawa strona sa tez lukami.
// 3. Luke zapisujemy jako (A+t, B-t). Jej srodek (A+B)/2 sie nie zmienia, wiec kolejnosc w zbiorze jest stala.
// 4. Nowa luka pochlania sasiednie, ktore przecina. Luki zamkniete usuwamy dopiero, gdy wpadna w nowa luke.
// 5. D jest za duze, gdy luki z lewej i z prawej sie polacza.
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
typedef pair<ll,ll> pll;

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

const ll INF=1e18;
int n;
vector<pll> e;                               // meteory wedlug czasu

bool ok(ll D){
    set<pll> g;                              // (A+B, A)
    g.insert({-INF,-INF});
    g.insert({INF,0});
    for(auto &q:e){
        ll t=q.first,l=q.second-D,r=q.second+D;
        ll lo=l,hi=r;                        // suma nowej luki z pochlonietymi
        auto it=g.lower_bound({2*q.second,-2*INF});
        while(it!=g.end()){                  // w prawo
            ll a=it->second+t,b=it->first-it->second-t;
            if(a<b){
                if(a>=r) break;
                lo=min(lo,a);
                hi=max(hi,b);
            }
            else if(a+b>=2*r) break;
            it=g.erase(it);
        }
        while(it!=g.begin()){                // w lewo
            --it;
            ll a=it->second+t,b=it->first-it->second-t;
            if(a<b){
                if(b<=l) break;
                lo=min(lo,a);
                hi=max(hi,b);
            }
            else if(a+b<=2*l) break;
            it=g.erase(it);
        }
        if(lo<-INF/2 && hi>INF/2) return false;
        g.insert({lo+hi,lo-t});
    }
    return true;
}

void solve(){
    n=rd();
    e.resize(n);
    ll lo=0,hi=INF;
    for(auto &q:e){
        q.first=2LL*rd();
        q.second=2LL*rd();
        hi=min(hi,q.first+abs(q.second));
    }
    sort(e.begin(),e.end());
    while(lo<hi){
        ll m=(lo+hi+1)/2;
        if(ok(m)) lo=m;
        else hi=m-1;
    }
    cout << lo/2 << (lo%2 ? ".5" : ".0") << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
