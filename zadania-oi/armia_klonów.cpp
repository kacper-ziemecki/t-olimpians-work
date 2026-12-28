// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Skan i p wydrukow mnoza armie przez (p+1). Przy s skanach i P wydrukach lacznie iloczyn jest najwiekszy,
//    gdy wydruki rozlozymy po rowno.
// 2. Wystarczy s <= 60, bo 2^60 > 10^18. Dla kazdego s szukamy binarnie najmniejszego P, ktore daje ponad n robotow.
// 3. Wynik nie przekracza 60*(a+b) (samo podwajanie), wiec wieksze P mozna pominac i nic sie nie przepelnia.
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

// czy s skanow i p wydrukow daje wiecej niz n robotow
bool enough(ll n,ll s,ll p){
    ll q=p/s,r=p%s,x=1;
    for(int i=0;i<s;i++){
        ll y=q+1+(i<r);
        if(x>n/y) return true;
        x*=y;
    }
    return x>n;
}

void solve(){
    ll n,a,b;
    cin >> n >> a >> b;
    ll best=4e18;
    for(ll s=1;s<=60;s++){
        ll lo=s,hi=max(s,200000000000LL/b);
        if(!enough(n,s,hi)) continue;
        while(lo<hi){
            ll mid=(lo+hi)/2;
            if(enough(n,s,mid)) hi=mid;
            else lo=mid+1;
        }
        best=min(best,s*a+lo*b);
    }
    cout << best << '\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
