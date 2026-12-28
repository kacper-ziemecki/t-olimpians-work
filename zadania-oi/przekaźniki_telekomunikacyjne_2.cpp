// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Gdy |dx| >= |dy|, sila wynosi s - |dx|; gdy |dy| >= |dx|, to s - |dy|. Dzieli to przekazniki wokol zapytania na cztery cwiartki.
// 2. Cwiartka x' - x >= |y' - y| to po obrocie o 45 stopni dominacja: x'+y' >= x+y oraz x'-y' >= x-y.
// 3. W tej cwiartce sila to (s + x) - x', wiec potrzebne jest maksimum s+x po zdominowanych przekaznikach.
// 4. Offline: sortujemy przekazniki i zapytania po u = x+y, a drzewo Fenwicka po v = x-y trzyma maksimum prefiksowe.
// 5. Pozostale cwiartki dostajemy przez zamiane wspolrzednych i znakow (cztery przebiegi). Wynik to maksimum z zerem.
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
ll rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    ll x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const ll INF=4000000000000000000LL;

void solve(){
    int n=rd(),m=rd(),k=n+m;
    vector<ll> x(k),y(k),s(n),ans(m,0);
    for(int i=0;i<k;i++){
        x[i]=rd();
        y[i]=rd();
        if(i<n) s[i]=rd();
    }
    vector<pair<ll,int>> u(k),v(k);
    vector<int> pos(k);
    for(int t=0;t<4;t++){
        // p = os glowna cwiartki, r = druga os
        auto p=[&](int i){ ll z=t&2 ? y[i] : x[i]; return t&1 ? -z : z; };
        auto r=[&](int i){ return t&2 ? x[i] : y[i]; };
        for(int i=0;i<k;i++) u[i]={p(i)+r(i),i}, v[i]={p(i)-r(i),i};
        sort(u.begin(),u.end());                        // przy remisie przekazniki (mniejsze numery) sa pierwsze
        sort(v.begin(),v.end());
        for(int i=0;i<k;i++) pos[v[i].second]=i && v[i].first==v[i-1].first ? pos[v[i-1].second] : i+1;
        vector<ll> f(k+1,-INF);
        for(auto [z,i]:u){
            if(i<n) for(int j=pos[i];j<=k;j+=j&-j) f[j]=max(f[j],s[i]+p(i));
            else{
                ll b=-INF;
                for(int j=pos[i];j;j-=j&-j) b=max(b,f[j]);
                ans[i-n]=max(ans[i-n],b-p(i));
            }
        }
    }
    for(ll z:ans) cout << z << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
