// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wszystkie przedzialy z prawym koncem <= X = 5*10^7 sprawdzamy sitem i dwoma wskaznikami.
// 2. Przedzial siegajacy dalej ma srednia N/k bliska co najmniej X, wiec liczb jest k <= N/X + niewiele, czyli najwyzej ok. 2100.
// 3. Srednia lezy miedzy skrajnymi liczbami przedzialu. Dla kazdego k wystarczy wiec sito na otoczeniu N/k o promieniu ok. 20k + 2000
//    (kolejne liczby pierwsze sa tam srednio co ok. 25).
// 4. Suma k kolejnych liczb pierwszych rosnie z poczatkiem, wiec okno przesuwamy. Gdy skrajne okna nie obejmuja N, powiekszamy otoczenie.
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

const int X=50000000;
vector<bool> np(X/2+1);                      // np[i]: liczba 2i+1 jest zlozona

void solve(){
    ll n;
    cin >> n;
    vector<int> base={2};                    // liczby pierwsze do pierwiastka z 10^11
    np[0]=true;
    for(int i=3;i*i<=X;i+=2) if(!np[i/2])
        for(int j=i*i/2;j<=X/2;j+=i) np[j]=true;
    for(int i=3;i<=316300;i+=2) if(!np[i/2]) base.pb(i);

    // dwa wskazniki: okno [l,r] kolejnych liczb pierwszych do X
    auto nxt=[&](int x){
        if(x==2) return 3;
        for(x+=2;x<X && np[x/2];) x+=2;
        return x;
    };
    int l=2,r=2;
    ll sum=2;
    while(r<X && l<=n){
        if(sum==n){
            cout << l << ' ' << r << endl;
            return;
        }
        if(sum<n || l==r) r=nxt(r), sum+=r;
        else sum-=l, l=nxt(l);
        while(l<r && sum>n) sum-=l, l=nxt(l);
    }

    // krotkie przedzialy wokol duzej sredniej
    if(n>X) for(ll k=1;k<=n/X+100;k++)
        for(ll d=20*k+2000;;d*=2){
            ll a=max(2LL,n/k-d),b=n/k+d;
            vector<char> bad(b-a+1);
            for(ll p:base){
                if(p*p>b) break;
                for(ll j=max(p*p,(a+p-1)/p*p);j<=b;j+=p) bad[j-a]=1;
            }
            vector<ll> q;
            for(ll i=a;i<=b;i++) if(!bad[i-a]) q.pb(i);
            if((ll)q.size()<k) continue;
            ll s=0;
            for(int i=0;i<k;i++) s+=q[i];
            if(s>n && a>2) continue;         // za malo liczb po lewej
            size_t i=k;
            while(s<n && i<q.size()) s+=q[i]-q[i-k], i++;
            if(s==n){
                cout << q[i-k] << ' ' << q[i-1] << endl;
                return;
            }
            if(s>n) break;                   // przeskoczylismy N
        }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
