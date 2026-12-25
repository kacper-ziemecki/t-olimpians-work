// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy podzialow grafu na klike K (wsparcie) i zbior niezalezny S (konspiratorzy).
// 2. Sortujemy stopnie malejaco i bierzemy najwieksze m, dla ktorego d_m >= m-1. Podzial istnieje wtedy i tylko wtedy,
//    gdy suma m najwiekszych stopni = m(m-1) + suma pozostalych. Wtedy m osob o najwiekszych stopniach tworzy K.
// 3. Dwa poprawne podzialy roznia sie co najwyzej jedna osoba w kazda strone, wiec z (K,S) dostajemy wszystkie przez:
//    - przeniesienie z K do S osoby bez znajomych w S (stopien m-1),
//    - przeniesienie z S do K osoby znajacej cale K (stopien m),
//    - zamiane osoby z K i osoby z S: pasuja pary, w ktorych obie maja stopien m-1 albo obie m.
// 4. Wystarcza wiec same stopnie. Obie grupy musza byc niepuste.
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
    vector<int> d(n);
    for(int& x:d){
        x=rd();
        for(int j=0;j<x;j++) rd();
    }
    sort(d.rbegin(),d.rend());
    int m=0;
    while(m<n && d[m]>=m) m++;
    ll k=0,s=0;
    for(int i=0;i<n;i++) (i<m ? k : s)+=d[i];
    if(k!=(ll)m*(m-1)+s){ cout<<"0\n"; return; }
    auto inK=[&](int x){ return (ll)count(d.begin(),d.begin()+m,x); };
    auto inS=[&](int x){ return (ll)count(d.begin()+m,d.end(),x); };
    ll res=m<n;
    if(m>1) res+=inK(m-1);
    if(n-m>1) res+=inS(m);
    res+=inK(m-1)*inS(m-1)+inK(m)*inS(m);
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
