// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najdalszy punkt jest wierzcholkiem wielokata utworzonego przez sumy podzbiorow wektorow:
//    dla pewnego kierunku bierzemy wszystkie wektory o dodatnim rzucie na niego.
// 2. Zaczynamy od najnizszego punktu - sumy wektorow skierowanych w dol. Boki wielokata to
//    dane wektory odwrocone w gore: prawa strone obchodzimy dodajac je w kolejnosci katow,
//    a lewa odejmujac je w tej samej kolejnosci.
// 3. Wynik to maksimum kwadratu odleglosci po odwiedzonych punktach. Czas O(n log n).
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
    int n=rd();
    vector<pii> v;
    ll x=0,y=0;
    while(n--){
        int a=rd(),b=rd();
        if(!a && !b) continue;
        if(b<0 || (b==0 && a<0)) x+=a, y+=b, a=-a, b=-b;
        v.pb({a,b});
    }
    sort(v.begin(),v.end(),[](const pii &a,const pii &b){ return a.first*b.second-a.second*b.first>0; });
    ll ans=x*x+y*y;
    for(int s:{1,-1})
        for(auto &p:v){
            x+=s*p.first;
            y+=s*p.second;
            ans=max(ans,x*x+y*y);
        }
    cout<<ans<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
