// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Obszary to spojne skladowe czarnych lisci drzewa; laczymy je strukturami find & union.
// 2. Sasiednie liscie znajdujemy, schodzac rownoczesnie po parze stykajacych sie wezlow: wewnetrzny rozwijamy na dwie cwiartki przy wspolnym boku, a lisc zostaje.
// 3. Kazdy wezel ma z danej strony tylko jednego partnera, wiec wszystkich par jest O(n); glebokosc bywa duza, wiec uzywamy wlasnego stosu.
// 4. Lisc na glebokosci d ma pole 4^(m-d). Wielkosci obszarow sa ogromne, ale da sie je porownac dokladnie:
//    zliczamy liscie po glebokosciach i przenosimy czworki z glebszych poziomow plycej (zapis w systemie czworkowym).
// 5. Zapis jednego obszaru ma tyle cyfr, co lisci (plus log), wiec calosc to O(n log n); wieksza jest liczba leksykograficznie wieksza od najplytszego poziomu.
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

const ll MOD=1000000007;
vector<array<int,4>> kid;                    // dzieci (kid[v][0]<0 = lisc)
vector<int> dep,p;
string s;

ll pw(ll a,ll b){
    ll r=1;
    for(;b;b>>=1,a=a*a%MOD) if(b&1) r=r*a%MOD;
    return r;
}

int fnd(int x){
    while(p[x]!=x) x=p[x]=p[p[x]];
    return x;
}

void solve(){
    ll m;
    cin >> m >> s;
    int n=s.size();
    kid.assign(n,{-1,-1,-1,-1});
    dep.assign(n,0);
    p.resize(n);
    iota(p.begin(),p.end(),0);
    // budowa drzewa: na stosie wezly, ktorym brakuje dzieci
    vector<pii> stk;
    for(int i=0;i<n;i++){
        if(!stk.empty()){
            auto &[v,c]=stk.back();
            kid[v][c++]=i;
            dep[i]=dep[v]+1;
            if(c==4) stk.pop_back();
        }
        if(s[i]=='4') stk.pb({i,0});
    }
    // pary stykajacych sie wezlow: t=0 - a po lewej od b, t=1 - a nad b
    vector<array<int,3>> st;
    auto push=[&](int a,int b,int t){ if(s[a]!='0' && s[b]!='0') st.pb({a,b,t}); };
    for(int i=0;i<n;i++) if(s[i]=='4'){
        auto &k=kid[i];
        push(k[0],k[1],0);
        push(k[2],k[3],0);
        push(k[0],k[2],1);
        push(k[1],k[3],1);
        while(!st.empty()){
            auto [a,b,t]=st.back();
            st.pop_back();
            if(s[a]=='1' && s[b]=='1'){ p[fnd(a)]=fnd(b); continue; }
            int a1=a,a2=a,b1=b,b2=b;
            if(s[a]=='4') a1=kid[a][t ? 2 : 1], a2=kid[a][3];
            if(s[b]=='4') b1=kid[b][0], b2=kid[b][t ? 1 : 2];
            push(a1,b1,t);
            push(a2,b2,t);
        }
    }
    // glebokosci lisci w kazdym obszarze
    vector<vector<int>> g(n);
    for(int i=0;i<n;i++) if(s[i]=='1') g[fnd(i)].pb(dep[i]);
    int cnt=0;
    vector<pii> best;                        // (-glebokosc, cyfra) od najplytszych
    for(int i=0;i<n;i++) if(!g[i].empty()){
        cnt++;
        sort(g[i].rbegin(),g[i].rend());
        vector<pii> r;
        size_t j=0;
        int d=g[i][0],carry=0;
        while(j<g[i].size() || carry){
            if(!carry) d=g[i][j];
            while(j<g[i].size() && g[i][j]==d) carry++, j++;
            if(carry%4) r.pb({-d,carry%4});
            carry/=4;
            d--;
        }
        reverse(r.begin(),r.end());
        best=max(best,r);
        vector<int>().swap(g[i]);
    }
    ll inv=pw(4,MOD-2),all4=pw(4,m),res=0;
    for(auto [d,c]:best) res=(res+all4*pw(inv,-d)%MOD*c)%MOD;
    cout << cnt << '\n' << res << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
