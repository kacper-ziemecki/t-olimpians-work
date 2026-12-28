// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niewykorzystane nowe kostki zawsze da sie dostawic tak, by upadly: w niepokonanej przerwie jest na nie miejsce albo stoja za ostatnia kostka.
// 2. Wynik to wiec N1 + N2 + dlugosc najdluzszego ciagu starych kostek, ktore da sie przewrocic w jedna strone (druga strona przez odbicie).
// 3. Wysoka kostka moze siegnac dalej niz jej sasiedzi. Kostka l siega do x+h; nastepna wazna to pierwsza o dalszym zasiegu.
//    Wazne kostki od l tworza stos (idziemy z l od prawej), a brak r = max(0, x nastepnej - zasieg) to koszt przejscia.
// 4. Koszt w jednostkach mniejszej wysokosci: q = ceil(r/Hmale), K = Hduze/Hmale. Duza kostka bez straty pokrywa K jednostek (q/K miejsc),
//    a reszte q%K pokrywa jedna duza albo q%K malych. Nadmiarowe duze ida na najwieksze reszty.
// 5. Reszty na sciezce trzymamy w trwalym drzewie przedzialowym (roznica dwoch wersji), by znac sume k najwiekszych.
// 6. Dla kazdego l sprawdzamy tylko, czy da sie pobic dotychczasowy rekord, wiec sprawdzen jest O(n).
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

const int V=1<<20,MX=4500000;
int lc[MX],rc[MX],cnt[MX],sz;                // trwale drzewo: liczba i suma reszt
ll sum[MX];
ll n1,n2,h1,h2,K;

int upd(int t,int a,int b,int v){
    int x=++sz;
    lc[x]=lc[t], rc[x]=rc[t], cnt[x]=cnt[t]+1, sum[x]=sum[t]+v;
    if(a==b) return x;
    int m=(a+b)/2;
    if(v<=m) lc[x]=upd(lc[t],a,m,v);
    else rc[x]=upd(rc[t],m+1,b,v);
    return x;
}

// suma k najwiekszych reszt z wersji t bez wersji s
ll top(int t,int s,ll k){
    if(cnt[t]-cnt[s]<=k) return sum[t]-sum[s];
    int a=0,b=V-1;
    ll r=0;
    while(a<b){
        int m=(a+b)/2,c=cnt[rc[t]]-cnt[rc[s]];
        if(c<=k){
            r+=sum[rc[t]]-sum[rc[s]];
            k-=c;
            t=lc[t], s=lc[s], b=m;
        }else t=rc[t], s=rc[s], a=m+1;
    }
    return r+k*a;
}

struct node{ int i,ver; ll reach,full,rest; };  // kostka, wersja drzewa, zasieg, sumy kosztow do konca

// najdluzszy ciag kostek przewracanych w prawo
int go(const vector<ll> &x,const vector<int> &h){
    int n=x.size(),best=1;
    sz=0;
    vector<node> st;
    for(int l=n-1;l>=0;l--){
        node t={l,0,x[l]+h[l],0,0};
        while(!st.empty() && st.back().reach<=t.reach) st.pop_back();
        if(!st.empty()){
            auto &p=st.back();
            ll q=(max(0LL,x[p.i]-t.reach)+h2-1)/h2;
            int r=q%K;
            t.full=p.full+q/K;
            t.rest=p.rest+r;
            t.ver=r ? upd(p.ver,0,V-1,r) : p.ver;
        }
        st.pb(t);
        while(l+best<n){
            // ostatnia wazna kostka na pozycji <= l+best
            auto &p=*partition_point(st.begin(),st.end(),[&](const node &y){ return y.i>l+best; });
            ll f=t.full-p.full,r=t.rest-p.rest;
            ll need=n1<=f ? (f-n1)*K+r : r-top(t.ver,p.ver,n1-f);
            if(need>n2) break;
            best++;
        }
    }
    return best;
}

void solve(){
    int n;
    cin >> n;
    vector<ll> x(n);
    vector<int> h(n);
    for(int i=0;i<n;i++) cin >> x[i] >> h[i];
    cin >> n1 >> h1 >> n2 >> h2;
    if(h1<h2) swap(h1,h2), swap(n1,n2);      // pierwsze pudelko ma wyzsze kostki
    K=h1/h2;
    int best=go(x,h);
    reverse(x.begin(),x.end());
    reverse(h.begin(),h.end());
    for(ll &v:x) v=-v;
    best=max(best,go(x,h));
    cout << n1+n2+best << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
