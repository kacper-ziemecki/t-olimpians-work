// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech S(k)=1+4+...+k^2. Liczba x z przedzialu (S(k-1),S(k)] ma k(x)>=k. Jest przerosnieta dokladnie wtedy,
//    gdy k(x)>k, bo wtedy wieksza liczba S(k) ma mniejszy wynik.
// 2. Tylko 31 liczb nie ma zadnego rozkladu (najwieksza to 128). Dopelnienie: x z liczb 1..k tworzy sie wtedy i tylko
//    wtedy, gdy tworzy sie S(k)-x. Dla duzych k nie da sie wiec uzyskac tylko x=S(k)-z, gdzie z to jedna z tych 31 liczb,
//    i wtedy k(x)=k+1.
// 3. Dla x<=S(20) liczymy k(x) plecakiem, dalej kazdy przedzial dodaje 31 liczb przerosnietych (ostatni - tylko te <=n).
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

const int L=2870;  // S(20)
int kx[L+1];

void solve(){
    ll n;
    cin>>n;
    bitset<L+1> r;
    r[0]=1;
    for(int k=1;k<=40;k++){
        auto nr=r|(r<<(k*k));
        for(int x=1;x<=L;x++) if(nr[x] && !r[x]) kx[x]=k;
        r=nr;
    }
    ll cnt=0,s=0,k=0;  // s=S(k)
    for(int x=1;x<=min<ll>(n,L);x++){
        if(s<x) k++, s+=k*k;
        cnt+=!kx[x] || kx[x]>k;
    }
    if(n<=L){
        if(kx[n]) cout<<kx[n];
        else cout<<'-';
        cout<<' '<<cnt<<'\n';
        return;
    }
    k=21, s=L+21*21;
    for(;s<n;k++, s+=k*k) cnt+=31;
    bool more=false;  // czy n potrzebuje k+1
    for(int z=1;z<=128;z++) if(!kx[z]){
        cnt+=s-z<=n;
        more|=s-z==n;
    }
    cout<<k+more<<' '<<cnt<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
