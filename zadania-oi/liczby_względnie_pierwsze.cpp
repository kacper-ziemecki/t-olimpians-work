// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczb wzglednie pierwszych z n nie wiekszych od x jest suma po bezkwadratowych dzielnikach d liczby n z +-(x/d).
//    Roznych czynnikow pierwszych jest najwyzej 12, wiec skladnikow najwyzej 4096.
// 2. k-ty element listy znajdujemy wyszukiwaniem binarnym po x.
// 3. Nastepne c elementow: sito na kolejnych blokach, w ktorych wykreslamy wielokrotnosci czynnikow pierwszych n.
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

void solve(){
    ll n,k;
    int c;
    cin >> n >> k >> c;
    vector<ll> p;
    ll m=n;
    for(ll i=2;i*i<=m;i++)
        if(m%i==0){
            p.pb(i);
            while(m%i==0) m/=i;
        }
    if(m>1) p.pb(m);
    vector<ll> d={1};                        // bezkwadratowe dzielniki ze znakiem
    for(ll q:p){
        int s=d.size();
        for(int i=0;i<s;i++) d.pb(-d[i]*q);
    }
    ll lo=1,hi=2e15;
    while(lo<hi){
        ll x=(lo+hi)/2,cnt=0;
        for(ll q:d) cnt+=x/q;
        if(cnt>=k) hi=x;
        else lo=x+1;
    }
    const int B=1<<20;
    vector<char> bad(B);
    bool first=true;
    for(ll s=lo;c>0;s+=B){
        fill(bad.begin(),bad.end(),0);
        for(ll q:p)
            for(ll j=(q-s%q)%q;j<B;j+=q) bad[j]=1;
        for(int j=0;j<B && c>0;j++)
            if(!bad[j]){
                if(!first) cout << ' ';
                first=false;
                cout << s+j;
                c--;
            }
    }
    cout << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
