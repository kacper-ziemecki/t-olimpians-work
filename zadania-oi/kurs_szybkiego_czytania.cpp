// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wystapienie zaczynajace sie na pozycji j zalezy tylko od v=(aj+b) mod n: symbol i-ty to 0, gdy (v+ai) mod n < p.
// 2. Kazda litera wzorca zabrania v z jednego przedzialu (cyklicznego) na [0,n): dla 0 sa to v z [p-ai, n-ai),
//    a dla 1 z [-ai, p-ai). Sumujemy dlugosci zakazanych przedzialow po posortowaniu.
// 3. a i n sa wzglednie pierwsze, wiec kazde v odpowiada dokladnie jednej pozycji j. Od liczby dozwolonych v odejmujemy
//    te, dla ktorych j>n-m (slowo by wystawalo) - jest ich m-1, sprawdzamy je razem z przedzialami.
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

void solve(){
    ll n,a,b,p;
    int m;
    string w;
    cin>>n>>a>>b>>p>>m>>w;
    vector<pii> bad;
    auto add=[&](ll l,ll len){  // przedzial cykliczny od l
        l=(l%n+n)%n;
        if(l+len<=n) bad.pb({l,l+len});
        else bad.pb({l,n}), bad.pb({0,l+len-n});
    };
    ll x=0;  // a*i mod n
    for(int i=0;i<m;i++,x=(x+a)%n){
        if(w[i]=='0') add(p-x,n-p);
        else add(-x,p);
    }
    vector<int> q;  // wartosci v dla pozycji, z ktorych slowo wystaje
    x=(a*(n-m+1)+b)%n;
    for(int i=1;i<m;i++,x=(x+a)%n) q.pb(x);
    sort(bad.begin(),bad.end());
    sort(q.begin(),q.end());
    ll res=0,e=0;  // e - koniec dotychczasowej sumy przedzialow
    size_t k=0;
    auto gap=[&](ll l,ll r){  // [l,r) jest dozwolone
        if(l>=r) return;
        res+=r-l;
        while(k<q.size() && q[k]<l) k++;
        while(k<q.size() && q[k]<r) k++, res--;
    };
    for(auto& [l,r]:bad) gap(e,l), e=max<ll>(e,r);
    gap(e,n);
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
