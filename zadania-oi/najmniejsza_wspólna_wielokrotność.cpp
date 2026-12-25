// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przedzial dlugosci 2 ma NWW = a(a+1), wiec a to po prostu pierwiastek z M (jeden kandydat).
// 2. Przedzial dlugosci >= 3 ma NWW >= a(a+1)(a+2)/2, wiec dla M <= 10^18 jest a <= ok. 1.26 mln.
// 3. Takich przedzialow jest lacznie ok. 1.4 mln, mozna wygenerowac je wszystkie, rozszerzajac b az NWW przekroczy 10^18.
// 4. Dla kazdej wygenerowanej wartosci szukamy jej wsrod posortowanych zapytan; pierwsza trafiona para ma najmniejsze a i b.
// 5. NWW(l, x) = l / NWD(l, x) * x, a NWD(l, x) = NWD(l mod x, x) liczymy juz na malych liczbach.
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

const ll LIM=1000000000000000000LL;

void solve(){
    int q;
    cin >> q;
    vector<ll> m(q);
    for(ll &x:m) cin >> x;
    vector<ll> v=m;                          // posortowane rozne zapytania
    sort(v.begin(),v.end());
    v.erase(unique(v.begin(),v.end()),v.end());
    vector<pii> ans(v.size(),{INT_MAX,INT_MAX});
    // przedzialy dlugosci co najmniej 3
    for(int a=1;a<=1300000;a++){
        ll l=(ll)a*(a+1);
        for(int b=a+2;;b++){
            int g=__gcd((int)(l%b),b);
            ll t=b/g;
            if(l>LIM/t) break;
            l*=t;
            int i=lower_bound(v.begin(),v.end(),l)-v.begin();
            if(i<(int)v.size() && v[i]==l) ans[i]=min(ans[i],{a,b});
        }
    }
    // przedzialy dlugosci 2
    for(size_t i=0;i<v.size();i++){
        ll a=sqrtl((long double)v[i]);
        while(a*(a+1)>v[i]) a--;
        while((a+1)*(a+2)<=v[i]) a++;
        if(a>=1 && a*(a+1)==v[i]) ans[i]=min(ans[i],{(int)a,(int)a+1});
    }
    for(ll x:m){
        pii p=ans[lower_bound(v.begin(),v.end(),x)-v.begin()];
        if(p.first==INT_MAX) cout << "NIE\n";
        else cout << p.first << ' ' << p.second << '\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
