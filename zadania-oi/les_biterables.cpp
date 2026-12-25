// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech F(x) = (liczba starych elementow <= x) - (liczba nowych pozycji <= x). Tyle elementow netto musi przejsc w prawo
//    przez odcinek jednostkowy za x, o ile zza lewych kulis nic nie wezmiemy.
// 2. Gdy z lewych kulis bierzemy c elementow (c ujemne: odkladamy), koszt to suma |F(x) + c| po odcinkach.
// 3. Najlepsze -c to mediana wartosci F wazona dlugoscia odcinkow.
// 4. Odcinkow o stalym F jest s_i + s_(i+1) + 1, wiec sortowanie ich po F wystarcza.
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

void solve(){
    int n=rd();
    ll d=rd();
    vector<ll> a,b;
    vector<pll> f;
    for(int i=0;i<n;i++){
        b.resize(rd());
        for(ll &x:b) x=rd();
        if(i){
            // scalanie obu aktow: pary (F, dlugosc odcinka)
            f.clear();
            size_t p=0,q=0;
            ll last=0,cur=0;
            while(p<a.size() || q<b.size()){
                bool fromA=q==b.size() || (p<a.size() && a[p]<b[q]);
                ll x=fromA ? a[p++] : b[q++];
                if(x>last) f.pb({cur,x-last});
                last=x;
                cur+=fromA ? 1 : -1;
            }
            f.pb({cur,d-last});
            sort(f.begin(),f.end());
            ll w=0,med=0,res=0;
            for(auto [v,l]:f){
                if(2*w<d) med=v;
                w+=l;
            }
            for(auto [v,l]:f) res+=abs(v-med)*l;
            cout << res << '\n';
        }
        swap(a,b);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
