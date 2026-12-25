// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trzymamy liczbe samcow i samic oraz pozycje w kole. Po odlocie samca kolejny odlatujacy jest
//    o a-1 miejsc dalej (w kole bez usunietego), a po odlocie samicy o b-1.
// 2. Dopoki pozostajemy wsrod ptakow jednej plci, odlatuje co a-ty (b-ty), wiec cale przejscie
//    symulujemy w O(1). Jedno okrazenie zmniejsza kolo o co najmniej 1/max(a,b), wiec przejsc jest
//    O(max(a,b) log n).
// 3. Numer k-tego ptaka odtwarzamy cofajac sie po zapamietanych przejsciach jego plci. Przejscie
//    (i,q,s): usunieto pozycje i, a potem jeszcze q-1 razy co (s-1) miejsc. Pozycja x>=i przed
//    przejsciem to x + 1 + min(q-1, (x-i)/(s-1)).
// 4. Przejsc jest okolo 2*10^5 po dwie liczby, wiec miescimy sie w 8 MB.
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
    ll c[2],s[2],k,p=0;
    cin>>c[0]>>c[1]>>s[0]>>s[1]>>k;
    ll males=c[0];
    vector<pii> h[2]; // przejscia: pierwsza pozycja, liczba odlotow
    int g=0;
    ll x=0;
    while(k){
        ll i=(p+s[g]-1)%(c[0]+c[1]);
        g=i>=c[0];
        if(g) i-=c[0];
        ll q=min(k,(c[g]-1-i)/s[g]+1);
        k-=q;
        x=i+(q-1)*(s[g]-1); // pozycja ostatniego odlotu
        c[g]-=q;
        p=x+(g ? c[0] : 0);
        h[g].pb({i,q-!k});  // szukanego ptaka juz nie liczymy
    }
    for(;!h[g].empty();h[g].pop_back()){
        pii t=h[g].back();
        if(x<t.first || !t.second) continue;
        x+=s[g]==1 ? t.second : 1+min(t.second-1LL,(x-t.first)/(s[g]-1));
    }
    cout<<x+1+(g ? males : 0)<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
